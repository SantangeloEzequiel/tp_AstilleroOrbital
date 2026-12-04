import * as measures from './blueprints/measures.js';

import * as THREE from 'three';
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';


//Medidas
const HEIGHT = measures.WINGS_HEIGHT;
const WIDTH = measures.WING3_WIDTH;

const PYLONS_HEIGHT = measures.WINGS_PYLONS_HEIGHT;
const FRAME_DIAMETER = measures.WINGS_FRAME_DIAMETER;


//********************* */
//      CLAW
//********************* */

function buildClawGeometry(height, width, radius, radialSegments, lengthSegments){

    //Recorrido de la garra
    const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, radius * 0.85, 0),
        new THREE.Vector3(width/3, height/2, 0),
        new THREE.Vector3(width/2, height/4, 0),
        new THREE.Vector3(width, height/5, 0)
    ]);

    const geometry = new ParametricGeometry(
        function(u,v,target){

            const phi = 2 * Math.PI * u;

            const point = curve.getPoint(v);
            const tangent = curve.getTangent(v).normalize();

            const normal = new THREE.Vector3(
                -tangent.y,
                tangent.x,
                0
            ).normalize();

            const binormal = new THREE.Vector3()
                .crossVectors(tangent,normal);


            //Variacion de la forma de la seccion
            const exponent = 0.5 + 1.5 * v;

            const width = height/12 * (1-v);
            const depth = height/25 * (1-v);

            const cos_phi = Math.cos(phi);
            const sin_phi = Math.sin(phi);

            const a = width * Math.sign(cos_phi) *
                Math.pow(Math.abs(cos_phi),exponent);

            const b = depth * Math.sign(sin_phi) *
                Math.pow(Math.abs(sin_phi),exponent);


            //Oriento la seccion sobre el recorrido
            const x = point.x + a * normal.x + b * binormal.x;
            const y = point.y + a * normal.y + b * binormal.y;
            const z = point.z + a * normal.z + b * binormal.z;

            target.set(x,y,z);

        },radialSegments,lengthSegments
    );

    return geometry;
}


//********************* */
//      PYLON
//********************* */

function buildPylonGeometry(radius,depth,radialSegments){

    const geometry = new THREE.CylinderGeometry(
        radius,radius,depth,radialSegments
    );

    geometry.rotateX(Math.PI/2);

    return geometry;
}


//********************* */
//    COMPLETE WING
//********************* */

export function createTieWings(){

    const radius = PYLONS_HEIGHT/2;

    const material = new THREE.MeshStandardMaterial({
        color: 0x808080,
        side: THREE.DoubleSide
    });

    //Garras
    const claw_geometry = buildClawGeometry(
        HEIGHT,WIDTH,radius,32,60
    );

    const claw_top = new THREE.Mesh(claw_geometry,material);
    const claw_bottom = new THREE.Mesh(claw_geometry,material);

    claw_bottom.rotateX(Math.PI);

    //Pylon
    const pylon_geometry = buildPylonGeometry(
        radius,FRAME_DIAMETER*2,60
    );

    const pylon = new THREE.Mesh(pylon_geometry,material);


    //GROUPING
    const wing = new THREE.Group();

    wing.add(claw_top);
    wing.add(claw_bottom);
    wing.add(pylon);

    wing.rotateY(-Math.PI/2);

    return wing;
}