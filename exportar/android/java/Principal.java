package co.villeta.ultimamolienda;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.Display;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.*;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/** Pantalla única: el juego corre en el WebView del sistema, con los archivos dentro del APK y la GPU del teléfono. */
public class Principal extends Activity {
    private static final String CASA = "juego.villeta.local", INICIO = "https://" + CASA + "/index.html";
    private static final Map<String, String> TIPOS = new HashMap<>();
    static {
        String[][] t = {{"html", "text/html"}, {"js", "text/javascript"}, {"css", "text/css"}, {"json", "application/json"}, {"webp", "image/webp"}, {"png", "image/png"}, {"jpg", "image/jpeg"}, {"svg", "image/svg+xml"}, {"woff2", "font/woff2"}, {"ttf", "font/ttf"}, {"mp3", "audio/mpeg"}, {"ogg", "audio/ogg"}, {"glb", "model/gltf-binary"}};
        for (String[] q : t) TIPOS.put(q[0], q[1]);
    }
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        pedirFluidez();
        abrir();
    }

    private void abrir() {
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(100);
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!CASA.equals(u.getHost())) return null;
                String ruta = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
                int p = ruta.lastIndexOf('.');
                String tipo = TIPOS.get(p < 0 ? "" : ruta.substring(p + 1).toLowerCase());
                try {
                    WebResourceResponse q = new WebResourceResponse(tipo == null ? "application/octet-stream" : tipo, tipo != null && tipo.startsWith("text") ? "utf-8" : null, getAssets().open("juego/" + ruta));
                    Map<String, String> h = new HashMap<>();
                    h.put("Cache-Control", "no-cache");
                    h.put("Access-Control-Allow-Origin", "https://" + CASA);
                    q.setResponseHeaders(h);
                    return q;
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", new HashMap<>(), null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (CASA.equals(r.getUrl().getHost())) return false;
                if ("https".equals(r.getUrl().getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* sin navegador */ }
                return true;
            }
            /* si el sistema se queda sin memoria y cierra el motor, el juego vuelve a abrir en vez de caerse */
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                v.destroy(); web = null; abrir(); return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public void onCloseWindow(WebView v) { finishAndRemoveTask(); }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void salir() { runOnUiThread(() -> finishAndRemoveTask()); }
        }, "AppVilleta");
        setContentView(web);
        web.loadUrl(INICIO);
        web.requestFocus();
    }

    /* la tasa de refresco más alta que tenga la pantalla a su resolución actual */
    private void pedirFluidez() {
        Display d = getWindowManager().getDefaultDisplay();
        Display.Mode a = d.getMode(), m = a;
        for (Display.Mode q : d.getSupportedModes()) if (q.getPhysicalWidth() == a.getPhysicalWidth() && q.getPhysicalHeight() == a.getPhysicalHeight() && q.getRefreshRate() > m.getRefreshRate()) m = q;
        WindowManager.LayoutParams l = getWindow().getAttributes();
        l.preferredDisplayModeId = m.getModeId();
        getWindow().setAttributes(l);
    }

    private void aPantallaCompleta() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
        } else getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) aPantallaCompleta(); }
    @Override protected void onPause() { super.onPause(); if (web != null) { web.evaluateJavascript("dispatchEvent(new Event('blur'))", null); web.onPause(); web.pauseTimers(); } }
    @Override protected void onResume() { super.onResume(); if (web != null) { web.resumeTimers(); web.onResume(); } }
    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }

    /* Atrás funciona como Escape: abre la pausa o devuelve una pantalla */
    @Override public void onBackPressed() {
        if (web != null) web.evaluateJavascript("(document.activeElement||document.body).dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}))", null);
    }
}
