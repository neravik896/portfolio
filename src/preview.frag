uniform float progress;
uniform float direction;
uniform float oldRatio;
uniform float newRatio;
vec3 fitImage(sampler2D tex,float aspect,vec2 st){
 float k=(size.x/size.y)/aspect;
 vec2 coord=(st-.5)*vec2(max(k,1.),max(1./k,1.))+.5;
 if(any(lessThan(coord,vec2(0)))||any(greaterThan(coord,vec2(1))))return vec3(.085);
 return texture(tex,coord).rgb;
}
void main(){
 float wave=sin(progress*3.14159265);
 float x=mix(1.-uv.x,uv.x,step(0.,direction));
 float frontier=progress*1.26-.13+.115*sin(uv.y*3.1)*wave;
 float s=x-frontier;
 float m=1.-smoothstep(-.014,.012,s);
 float b=exp(-abs(s)*8.)*wave;
 vec2 ripple=vec2(direction*(b*.165+wave*.027),b*.38*(uv.y-.48));
 vec3 left=fitImage(first,oldRatio,uv-ripple);
 vec3 right=fitImage(second,newRatio,(uv-.5)*(1.-.12*wave)+.5+ripple);
 color=vec4(mix(left,right,m)+b*.08,1.);
}
