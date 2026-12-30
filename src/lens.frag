uniform vec2 center;
uniform vec2 velocity;
uniform float radius;
uniform float expand;
void main(){
 vec2 p=(uv*size-center);
 vec2 axis=normalize(velocity+vec2(.00001));
 float force=min(.18,length(velocity)/radius*.75);
 vec2 q=vec2(dot(p,axis)/(1.+force),dot(p,vec2(-axis.y,axis.x))*(1.+force*.62));
 float a=atan(p.y,p.x);
 float r=radius*(1.+force*.16*sin(3.*a+force*6.))+expand*length(size)*1.15;
 float d=length(q)-r;
 vec3 base=texture(first,uv).rgb;
 if(d>12.){color=vec4(base,1.);return;}
 float f=clamp(length(q)/r,0.,1.);
 float rim=pow(f,15.);
 // Curved surface, with steeper refraction in the last few millimetres.
 vec2 normal=normalize(p+vec2(.00001));
 vec2 coord=uv-((p*.048*(1.-f*f)+normal*rim*11.)+velocity*rim*.36)*(1.-expand)/size;
 vec3 metal=texture(second,coord).rgb;
 float spec=pow(max(0.,dot(normal,vec2(-.62,-.785))),9.);
 float spec2=pow(max(0.,dot(normal,vec2(.59,.807))),12.);
 metal+=vec3(rim*(.12+.65*spec+.4*spec2)+.11*spec*pow(f,3.))*(1.-expand);
 vec3 c=mix(metal,base*(1.-.24*exp(-max(0.,d)*.34)),smoothstep(-1.,.4,d));
 float edge=1.-smoothstep(.6,1.65,abs(d+.35));
 c=mix(c,vec3(.68+.32*cos(a*3.+1.5)),edge);
 c+=vec3(.82*exp(-abs(d+2.6)*.82)*(spec+spec2)+.3*exp(-abs(d-1.45)*1.6));
 float ticks=1.-smoothstep(.24,1.,min(abs(p.x),abs(p.y)));
 c=mix(c,vec3(.99),ticks*smoothstep(1.,2.,abs(d))*(1.-smoothstep(7.,8.,abs(d)))*.9);
 color=vec4(c,1.);
}
