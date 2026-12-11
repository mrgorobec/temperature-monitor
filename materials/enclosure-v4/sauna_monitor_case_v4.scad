// Sauna Monitor v4 - ESP32 30-pin USB-C, header pins DOWN, Dupont plugs attached.
// External assembled size: 100x60x50 mm. Place OUTSIDE hot sauna.
// IMPORTANT: provisional dimensions based on common modules, NOT measurements of user's boards.
// Place parts on print bed with wall-facing base DOWN; lid outside face DOWN.
// Modes: body, lid, board_spacer_2, board_spacer_4, board_spacer_6, usb_test, sensor_test.
$fn=64;
part="body";
W=100; H=60; caseD=45; lidD=5; wall=3; corner=5;
// Board is orientated lengthwise along X, with USB-C on LEFT x=0 wall.
// PCB seat is z=24 mm; floor top is z=3 => ~21mm for pins+Dupont housings.
boardSeat=24; boardLenNom=53; boardWidthNom=28.3;
boardX=8; boardY=30;
usbY=30; usbZ=26.5; usbW=12.5; usbH=8;
// Rear sensor hole: x=83 y=30, unobstructed, Ø7.5mm.
sensorX=83; sensorY=30; sensorD=7.5;
// OLED expected 0.96" module ~27.5x27.5mm hole centers approx 23x23mm.
oledX=71; oledY=30; oledHole=23;
module rr(w,h,r){hull() for(x=[r,w-r],y=[r,h-r]) translate([x,y]) circle(r=r);}
module roundplate(w,h,d,r){linear_extrude(height=d)rr(w,h,r);}
module wall_holes(){ for(x=[9,91],y=[9,51]){
 translate([x,y,-.1]) cylinder(d=4.2,h=3.4);
 translate([x,y,1.4]) cylinder(d=7.0,h=1.8);
}}
module usb_cut(){
 // Female USB-C socket lies about z=26.5 on this estimated ESP32 orientation.
 translate([-.5,usbY-usbW/2,usbZ-usbH/2]) cube([wall+1.3,usbW,usbH]);
 translate([-.5,usbY-7.7,usbZ-5.2]) cube([1.6,15.4,10.4]);
 // Inside wall channel keeps connector accessible. Board is positioned at X~8.
 translate([wall-.1,usbY-7.25,usbZ-4.8])cube([6.5,14.5,9.6]);
}
module pcb_mount(){
 difference(){
  union(){
   // Central pedestal under PIN-FREE center only, not under either row of headers.
   translate([10,27,wall])cube([54,6,boardSeat-wall]);
   // Low lateral nibs outside the presumed PCB sides (y=15.85 and 44.15).
   for(x=[17,53]){
    translate([x-3,14.1,wall])cube([6,1.2,boardSeat-wall+1.2]);
    translate([x-3,44.7,wall])cube([6,1.2,boardSeat-wall+1.2]);
   }
   // Positive stop stops USB insertion from driving ESP32 deeper into the box.
   // Choose shim (2/4/6mm) for short PCBs as required, secured with adhesive.
   translate([65,27,wall])cube([2,6,boardSeat-wall+2.4]);
  }
  // Tunnel slots under PCB for two 2.5mm-wide cable ties.
  // Lead ties through these tunnels, wrap around board, close gently.
  for(x=[21,49])translate([x-1.9,26.6,boardSeat-3.5])cube([3.8,6.8,2.5]);
 }
}
module body(){
 difference(){
  union(){
   difference(){
    roundplate(W,H,caseD,corner);
    translate([wall,wall,wall])roundplate(W-2*wall,H-2*wall,caseD+.5,corner-wall+.2);
   }
   pcb_mount();
  }
  wall_holes();
  translate([sensorX,sensorY,-.4])cylinder(d=sensorD,h=wall+1);
  usb_cut();
 }
}
module lid(){
 difference(){
  union(){
   roundplate(W,H,lidD,corner);
   // Lid registration rim within box opening, no forced snaps to avoid breakage.
   translate([wall+.45,wall+.45,lidD])difference(){
    roundplate(W-2*(wall+.45),H-2*(wall+.45),3.3,corner-wall-.45);
    translate([1.5,1.5,-.2])roundplate(W-2*(wall+1.95),H-2*(wall+1.95),3.8,1);
   }
   // OLED mounting bosses (pilot for M2 screw; need verify hole pitch with caliper)
   for(dx=[-oledHole/2,oledHole/2],dy=[-oledHole/2,oledHole/2])
    translate([oledX+dx,oledY+dy,lidD])cylinder(h=5.2,d=5.4);
  }
  // OLED front viewing port
  translate([oledX-13,oledY-7.75,-.5])cube([26,15.5,lidD+.8]);
  // Mild front relief / bevel step
  translate([oledX-14.2,oledY-8.95,-.1])linear_extrude(height=1.1,scale=[.93,.87])square([28.4,17.9]);
  for(dx=[-oledHole/2,oledHole/2],dy=[-oledHole/2,oledHole/2])
   translate([oledX+dx,oledY+dy,lidD+1])cylinder(d=1.7,h=4.7);
  // Clearance for OLED pin header facing the lid. Final geometry depends on header orientation.
  translate([oledX-10,oledY+13.6,1.1])cube([20,6.3,lidD-1.0]);
 }
}
// Slip-in spacers (optional), trimmed to exact measured board length after test.
module board_spacer(t){cube([t,6,3]);}
module usb_test(){difference(){cube([19,30,23]);
 translate([-.4,15-usbW/2,11.5-usbH/2])cube([3.8,usbW,usbH]);
 translate([-.4,15-7.7,11.5-5.2])cube([1.5,15.4,10.4]);
}}
module sensor_test(){difference(){cube([20,20,3]);translate([10,10,-.5])cylinder(d=sensorD,h=4);}}
if(part=="body")body();
else if(part=="lid")lid();
else if(part=="usb_test")usb_test();
else if(part=="sensor_test")sensor_test();
else if(part=="board_spacer_2")board_spacer(2);
else if(part=="board_spacer_4")board_spacer(4);
else if(part=="board_spacer_6")board_spacer(6);
