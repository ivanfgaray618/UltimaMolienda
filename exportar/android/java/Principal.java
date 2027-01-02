package co.villeta.ultimamolienda;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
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
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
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
    private PermissionRequest pideMicro;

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
                String tipo = TIPOS.get(p < 0 ? "" : ruta.substring(p + 1).toLowerCase()), rango = r.getRequestHeaders().get("Range");
                if (rango != null && tipo != null && tipo.startsWith("audio")) return trozo(ruta, tipo, rango);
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
            /* el micrófono del chat de voz: solo para el juego y solo si la persona lo acepta */
            @Override public void onPermissionRequest(PermissionRequest q) {
                boolean voz = false;
                for (String s : q.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(s)) voz = true;
                if (!voz || !CASA.equals(q.getOrigin().getHost())) { q.deny(); return; }
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { q.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); return; }
                if (pideMicro != null) pideMicro.deny();
                pideMicro = q;
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 7);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest q) { if (pideMicro == q) pideMicro = null; }
        });
        web.addJavascriptInterface(new Object() {
            @JavascriptInterface public void salir() { runOnUiThread(() -> finishAndRemoveTask()); }
        }, "AppVilleta");
        setContentView(web);
        web.loadUrl(INICIO);
        web.requestFocus();
    }

    @Override public void onRequestPermissionsResult(int n, String[] p, int[] r) {
        if (n != 7 || pideMicro == null) return;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) pideMicro.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pideMicro.deny();
        pideMicro = null;
    }

    /* la música se pide por trozos: sin esto no se puede adelantar ni repetir */
    private WebResourceResponse trozo(String ruta, String tipo, String rango) {
        try (InputStream e = getAssets().open("juego/" + ruta)) {
            byte[] todo = new byte[e.available()];
            int n = 0, l;
            while (n < todo.length && (l = e.read(todo, n, todo.length - n)) > 0) n += l;
            String[] q = rango.replace("bytes=", "").split(",")[0].trim().split("-", -1);
            int a = q[0].isEmpty() ? Math.max(0, n - Integer.parseInt(q[1])) : Integer.parseInt(q[0]);
            int b = q[0].isEmpty() || q.length < 2 || q[1].isEmpty() ? n - 1 : Math.min(n - 1, Integer.parseInt(q[1]));
            Map<String, String> h = new HashMap<>();
            h.put("Accept-Ranges", "bytes");
            if (a > b) { h.put("Content-Range", "bytes */" + n); return new WebResourceResponse(tipo, null, 416, "Fuera de rango", h, new ByteArrayInputStream(new byte[0])); }
            h.put("Content-Range", "bytes " + a + "-" + b + "/" + n);
            h.put("Content-Length", String.valueOf(b - a + 1));
            return new WebResourceResponse(tipo, null, 206, "Partial Content", h, new ByteArrayInputStream(todo, a, b - a + 1));
        } catch (IOException | NumberFormatException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", new HashMap<>(), null);
        }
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
