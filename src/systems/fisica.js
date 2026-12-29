let salto=0,vy=0;
function saltar(){if(!pausa&&modo==0&&vy==0&&(salto<.1||salto==6))vy=.9}
function mover(o,dx,dy){const s=typeof p!='undefined'&&o===p&&salto>2,r=o===p?RADIO_JUGADOR:4;if(libre(o.x+dx,o.y,r,s))o.x+=dx;if(libre(o.x,o.y+dy,r,s))o.y+=dy}
