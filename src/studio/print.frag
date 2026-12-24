varying vec2 paper;
uniform float id,time;
uniform vec2 mouse;
uniform vec3 inks[6];
float noise(vec2 p){
 vec3 z=fract(vec3(p.xyx)*.1031);
 z+=dot(z,z.yzx+33.33);
 return fract((z.x+z.y)*z.z);
}
float rect(vec2 p,vec2 b){
 vec2 q=abs(p)-b;
 return length(max(q,0.))+min(max(q.x,q.y),0.);
}
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float design(vec2 p,float k,float t){
 float r=length(p),a=atan(p.y,p.x);
 if(k<.5)return sin(56.*r-t);
 if(k<1.5)return cos(14.*a+t)+.35*sin(r*40.);
 if(k<2.5){
  vec2 q=fract(p*4.)-.5;
  return q.y-q.x*sign(sin(p.y*12.566));
 }
 if(k<3.5){
  vec2 q=p*1.16;
  float h=sqrt(max(.0,1.-dot(q,q)));
  return r>.86?-.5:sin(15.*atan(q.x,h))*cos(16.*asin(clamp(q.y,-1.,1.)));
 }
 if(k<4.5)return sin(23.*p.y+5.*sin(p.x*5.+t));
 if(k<5.5)return r-.63-.28*cos(13.*a+t);
 if(k<6.5)return sin(34.*max(abs(p.x),abs(p.y)));
 if(k<7.5)return sin(24.*p.y+13.*abs(fract(p.x*2.)-.5)+t);
 if(k<8.5)return min(.96-r,sin(a*22.+t));
 return .34-length(fract(p*2.5)-.5);
}
void main(){
 vec2 p=paper*2.-1.;
 float grain=noise(gl_FragCoord.xy)-.5;
 float t=id*1.86+time*(.19+.035*mod(id,4.))*(mod(id,2.)==0.?1.:-1.);
 vec2 q=rotate(.18*sin(t)+.19*mouse.x)*p;
 q+=.035*vec2(cos(t),sin(t))+.004*grain;
 float k=mod(id,10.);
 vec3 a=inks[int(mod(2.*id+floor(id/3.),6.))];
 vec3 b=inks[int(mod(2.*id+floor(id/3.)+2.+mod(id,3.),6.))];
 vec3 stock=mod(id,3.)==0.?vec3(1.,.96,.81):a;
 vec3 ink=mod(id,3.)==0.?a:b;
 float f=design(q,k,t);
 float offset=design(q+.014*vec2(sin(t)+mouse.x,.7+mouse.y),k,t);
 float screen=length(fract(rotate(.41)*p*42.)-.5);
 float shading=clamp(.55+.42*dot(q,vec2(.7,-.65))+.13*sin(t),0.,1.);
 float dots=1.-smoothstep(.0,.075,screen-.49*shading);
 float edge=max(fwidth(f),.0008);
 vec3 col=mix(stock,ink,smoothstep(-edge,edge,f+.016));
 col=mix(col,col*(.22+.78*b),.6*smoothstep(-edge,edge,offset));
 float radius=length(q);
 if(k==3.||k==9.||k==0.){
  float ball=k==3.?.86:.61;
  if(radius<ball){
   float z=sqrt(max(0.,1.-radius*radius/(ball*ball)));
   float l=clamp(dot(vec3(q/ball,z),normalize(vec3(mouse*.5+vec2(-.5,.6),.65))),0.,1.);
   vec3 globe=mix(b,a,l);
   col=mix(col,globe,k==3.?.46:.97);
   col+=.26*pow(l,5.);
  }
 }
 col*=1.-dots*.29;
 if(mod(id,4.)==1.&&rect(p,vec2(.84))<0.&&min(abs(fract(p.x*6.)-.5),abs(fract(p.y*6.)-.5))<.017)col*=.46;
 // Registration target, press strip and corner crop marks.
 vec2 mark=abs(p)-.86;
 if(abs(length(mark)-.054)<.007||abs(rect(mark,vec2(.084,.005)))<.005||rect(mark,vec2(.005,.084))<0.)col=vec3(.055);
 if(max(mark.x,mark.y)>.06&&min(abs(mark.x),abs(mark.y))<.006)col=vec3(.055);
 if(abs(p.x)<.58&&p.y<-.89&&p.y>-.96)col=inks[int(floor((p.x+.58)*5.17))];
 gl_FragColor=vec4(col+grain*.105+(step(.5,noise(floor(p*180.)))-.5)*.026,1.);
}
