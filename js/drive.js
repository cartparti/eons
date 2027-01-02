// Moving parts. Every wheel, hoof, oar, propeller and sail carries a tag saying what it turns about, and the graphics card does the turning.
// tag: [kind, a, b, c]. 1 wheel: height, depth, radius. 2 leg: hip height, depth, beat. 3 oar: height, depth, side. 4 propeller: across, height, speed. 5 sail: height of its foot, beat. 6 pennant: depth of the pole. 7 nodding head: height, depth. 8 mast that turns: across, depth. 9 pedals and their wheel: height, depth, gear
import * as THREE from '../vendor/three.module.min.js';
const CODE = `attribute vec4 aSpin;attribute vec2 aGo;uniform vec4 uWind;
void tn(inout float a,inout float b,float r){float s=sin(r),c=cos(r),x=a*c-b*s;b=a*s+b*c;a=x;}
void drive(inout vec3 p,float at){float k=aSpin.x;if(k<.5)return;vec3 o=vec3(0.);float y=0.,m=min(1.,aGo.y*2.);
if(k<1.5||k>8.5){p.yz-=aSpin.yz*at;tn(p.z,p.y,-aGo.x/aSpin.w);p.yz+=aSpin.yz*at;}
else if(k<2.5){p.yz-=aSpin.yz*at;float f=aGo.x*17.+aSpin.w;tn(p.z,p.y,sin(f)*.55*m);p.yz+=aSpin.yz*at;p.y+=max(0.,cos(f))*.035*m*at;}
else if(k<3.5){vec3 c=vec3(aSpin.w*.33,aSpin.yz)*at;p-=c;float f=uT*2.5;tn(p.x,p.z,sin(f)*.5*m*sign(aSpin.w));tn(p.x,p.y,(cos(f)*.16+.04)*m*sign(aSpin.w));p+=c;}
else if(k<4.5){p.xy-=aSpin.yz*at;tn(p.x,p.y,uT*aSpin.w);p.xy+=aSpin.yz*at;}
else if(k<5.5){float h=max(0.,position.y-aSpin.y);p.z+=at*(sin(uT*1.7+aSpin.z+position.x*3.+position.y*2.)*.045+.03*m+.04*uWind.z)*min(1.,h*2.);}
else if(k<6.5){float d=max(0.,aSpin.y-position.z);p.x+=at*sin(uT*7.+d*16.)*d*(.12+.3*min(uWind.z,1.5));}
else if(k<7.5){p.yz-=aSpin.yz*at;tn(p.z,p.y,sin(aGo.x*17.)*.09*m+sin(uT*.8+instanceMatrix[3].x)*.05);p.yz+=aSpin.yz*at;}
else {p.xz-=aSpin.yz*at;tn(p.x,p.z,uT*1.4);p.xz+=aSpin.yz*at;}}`;
export const driven = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#define DRIVEN').replace('void main() {', CODE + '\nvoid main() {').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\ndrive(objectNormal,0.);').replace('#include <begin_vertex>', '#include <begin_vertex>\ndrive(transformed,1.);'); };
// each copy knows how far it has rolled and how fast it is going
export function rolling(m, n) { const g = m.geometry; if (!g.attributes.aSpin) g.setAttribute('aSpin', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); g.setAttribute('aGo', new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2)); m.roll = (i, dist, v) => { const a = g.attributes.aGo; a.array[i * 2] = dist; a.array[i * 2 + 1] = v; a.needsUpdate = true; }; return m; }
