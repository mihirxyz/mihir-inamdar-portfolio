const common = `
  uniform float time, intro, spin, scroll, count, end;
  uniform vec2 size, origin, pointer;
  uniform vec3 weights;
  const float PI = 3.14159265;
  mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
  float sat(float a){return clamp(a,0.,1.);}
  float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
`

export const vertex =
  common +
  `
attribute vec2 curve;
varying vec3 n, pos, side;
uniform float flex[43];
varying float occlusion, silk, uvX,glint;
void main(){
  float i=float(gl_InstanceID), t=i/(count-1.), x=t*2.-1.;
  float f=flex[gl_InstanceID];
  float sweep=(intro-.13)*1.18-t;
  glint=exp(-sweep*sweep*65.)*.64+min(1.,abs(f)*1.65);
  float q=abs(x);
  float wave=sin(t*PI*2.+time*.83);
  float k=smoothstep(0.,.90,intro-t*.27);
  float surge=(1.-k)*sin(3.2*k+.5);
  float area=exp(-pow(abs(pointer.x-x)*3.25,2.));
  float lift=pointer.y*area;
  float peak=1.88+.26*sin(PI*q)-1.98*(1.-smoothstep(-.14,.80,q));
  float base=-1.96+2.13*(1.-smoothstep(.45,.77,q))-1.11*(1.-smoothstep(-.08,.56,q));
  float halfY=(peak-base)*.5, center=(peak+base)*.5;
  float halfZ=.94+.045*wave;
  float depth=.40*cos(2.*PI*t-.6);
  float angle=.24*sin(x*4.8+.5)+.09;
  float yaw=.36+spin;
  float pitch=-.285+pointer.y*.05;
  float drift=.055*sin(time*.86+3.*t);
  float swing=.46*surge+.28*lift+.51*f;

  vec3 b=vec3(x*2.65,center+drift+.55*lift+.46*surge*sin(7.*t+1.),depth);
  vec3 w=vec3(x*2.8,1.07*sin(x*4.+time*.85),.47*cos(x*4.+time*.85));
  vec3 o=vec3(0.,1.87,0.);
  float around=(i/count)*PI*2.+time*.15;
  o.xy=rot(around)*o.xy;
  o.z=.52*sin(around*3.+time*.4);
  // Assemble the closing rosette as the footer enters view.
  float fan=end*(.84+.16*cos(around*4.));
  o.xy*=1.+fan*.7;
  o.xy=rot(fan*1.45)*o.xy;
  o.z+=fan*sin(around*5.);
  o.y-=fan*1.4;
  float roll=weights.z*(around+fan*1.1);
  b=b*weights.x+w*weights.y+o*weights.z;
  b.y+=f*.53;
  b.z+=f*.38;
  halfY=dot(weights,vec3(halfY,1.28+.27*wave,.97));
  halfZ=dot(weights,vec3(halfZ,.93,.82));
  angle=dot(weights,vec3(angle,1.2*sin(x*3.+time*.8),around*1.5+time*.36))+swing;
  yaw+=weights.y*(-.21)+weights.z*(-.35);
  pitch+=weights.z*(-.37);
  float radius=min(.28,halfY*.69);
  float thickness=2.65/(count-1.)*.50;
  vec3 p=vec3(position.z*(thickness-.014),position.x*(halfY-radius),position.y*(halfZ-radius));
  vec3 N=normal;
  p.yz+=curve*(radius-.014);
  p+=.014*N;
  side=vec3(p.x/thickness,p.y/halfY,p.z/halfZ);
  float edge=max(abs(side.y),abs(side.z));
  occlusion=mix(.16,1.,smoothstep(.65,1.08,edge));
  if(i==0.||i==count-1.)occlusion=1.;
  occlusion=mix(occlusion,1.,1.-abs(N.x));
  p.yz=rot(angle)*p.yz;
  N.yz=rot(angle)*N.yz;
  p.xy=rot(roll)*p.xy;
  N.xy=rot(roll)*N.xy;
  p+=b;
  p.xz=rot(-yaw)*p.xz;
  N.xz=rot(-yaw)*N.xz;
  p.yz=rot(-pitch)*p.yz;
  N.yz=rot(-pitch)*N.yz;
  p.xy=rot(.038)*p.xy;
  N.xy=rot(.038)*N.xy;

  // Each sheet unfurls, twists and runs past the viewport on scroll.
  float s=smoothstep(.055,.78,scroll-.023*sin(t*6.));
  float v=side.y;
  float u=x+side.x/(count-1.)*1.026;
  float pleat=time*.7+u*6.8+v*2.8;
  vec2 cloth=vec2(u*1.54+.21*sin(pleat*.56)+v*.28,
    v*1.72+sin(u*5.+time*.42)*.27);
  cloth.x+=sign(x+.001)*2.2*smoothstep(.63,1.023,scroll+.017*cos(4.*u)+.04*v);
  float unfold=smoothstep(.03,.76,s);
  vec2 screen=origin+p.xy*size*16./(16.-p.z);
  screen.y-=scroll*.8;
  screen=mix(screen,cloth,unfold);
  silk=smoothstep(.24,.88,s);
  uvX=u;
  pos=p;
  n=N;
  gl_Position=vec4(screen,-mix(p.z,cos(pleat)*.6+side.z*.08,unfold)*.115,1.);
}`

export const fragment =
  common +
  `
varying vec3 n, pos, side;
varying float occlusion, silk, uvX,glint;

void main(){
  vec3 N=normalize(n);
  vec3 V=normalize(vec3(0.,0.,16.)-pos);
  vec3 R=reflect(-V,N);
  float key=sat(dot(N,normalize(vec3(-.4,.8,.42))));
  float bounce=sat(.45+.24*pos.y+.25*sin(pos.z*2.+pos.x*1.5));
  float facing=sat(dot(N,V));
  float shelf=smoothstep(.59,.83,R.y);
  float stripe=exp(-abs(R.y-.39+.11*R.x)*9.);
  float fresnel=pow(1.-facing,3.);
  float soft=exp(-pow(abs(R.x+.84)*3.,2.))*smoothstep(-.75,.27,R.y);
  vec3 dark=vec3(.001,.004,.097);
  vec3 blue=vec3(.002,.088,.96);
  vec3 col=mix(dark,blue,sat(.10+key*.73+bounce*.28));
  col+=vec3(.16,.27,.24)*shelf+soft*vec3(.07,.14,.21);
  col+=stripe*vec3(.3,.36,.32)*(.32+.68*key);
  col+=fresnel*vec3(.25,.33,.5);
  float rim=smoothstep(.83,.999,max(abs(side.y),abs(side.z)));
  float exposure=smoothstep(-2.3,2.36,pos.y+.55*pos.z+.5*pos.x);
  col*=.54+.60*exposure;
  col+=vec3(.09,.15,.52)*smoothstep(.12,.98,exposure);
  col*=mix(.19,1.,rim*rim+(1.-rim*rim)*step(.994,abs(uvX)));
  col+=vec3(.32,.38,.48)*pow(sat(1.-abs(R.x*.53+R.y-.56)),16.)*rim;
  col*=.65+.35*occlusion;
  col+=vec3(.012,.017,.08)*bounce;
  col+=vec3(.22,.34,.47)*glint*(.24+.76*rim)*(.27+key);
  if(silk>0.){
  float fold=uvX*25.+side.y*2.2+time*.65+1.5*sin(uvX*6.-side.y+time*.35);
  fold+=.6*sin(uvX*32.+time*.45);
  float thread=.45+.36*sin(fold)+.17*cos(2.1*fold);
  vec3 fabric=vec3(.42,.018,.12)*(.46+thread)+vec3(.47,.21,.17)*pow(sat(thread),4.);
  float seam=abs(uvX);
  // A woven chain inside two narrow lines runs along each opening edge.
  float hem=abs(seam-.053);
  float diamond=abs(fract(side.y*16.)-.5)+hem*29.;
  float pattern=1.-smoothstep(.045,.11,abs(diamond-.38));
  float selvedge=1.-smoothstep(.0014,.0026,abs(hem-.019));
  selvedge+=1.-smoothstep(.0007,.0016,abs(hem-.025));
  float gold=sat((pattern+selvedge)*smoothstep(.465,.63,scroll));
  gold+=step(.72,seam)*step(seam,.74)+step(.75,seam)*step(seam,.754);
  fabric+=.019*sin(gl_FragCoord.y*2.+uvX*88.);
  fabric*=.93+.07*smoothstep(.0,.92,abs(side.x));
  fabric=mix(fabric,vec3(.92,.62,.26)*(.53+thread),gold);
  col=mix(col,fabric,silk);
  }
  col+=(grain(gl_FragCoord.xy)-.5)*.04;
  gl_FragColor=vec4(col,1.);
}`
