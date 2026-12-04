import * as THREE from 'three';

import * as dat from 'dat.gui';

//medidas
import * as HANGAR_measures from '../models_code/TIE-Fighter-Construction-Facility/blueprints/measures.js';
import * as TIE_measures from '../models_code/TIE-Fighter/blueprints/measures.js';

import { SceneManager } from './sceneManager.js';
import { AnimateScene } from './animateScene.js';

//Defino menu
const params = {
    camaraActual: 'ORBITAL',
	wingVariants: 'GENERIC',
	engineVariants: 'NONE'
};

//defino las camaras
import { CAMERA } from './cameras.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

let cameras = {};
let activeCamera= CAMERA.ORBITAL;

//controles
let controls_orbital;
let controls_orbital_ship;
const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
	e: false,
	q: false,
	' ': false,
	x: false,
	arrowup: false,
    arrowdown: false,
    arrowleft: false,
    arrowright: false
};
window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key in keys) keys[key] = true;
});
window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key in keys) keys[key] = false;
});


//scene
let scene, renderer, container, sceneManager;

//animation
let animateScene, animationSpeed = 1, RESTART = false, isAnimating = false, isAnimationDone = false;
let animate_button;

function setupThreeJs() {
	container = document.getElementById('container3D');

	renderer = new THREE.WebGLRenderer();
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFShadowMap;

	scene = new THREE.Scene();

	container.appendChild(renderer.domElement);
	
	//Creo las camaras
	for (let i in CAMERA) {
    	cameras[CAMERA[i]] = new THREE.PerspectiveCamera(75,window.innerWidth / window.innerHeight,0.1,1100);
	}
	//Camara orbital general
	controls_orbital = new OrbitControls(cameras[CAMERA.ORBITAL], renderer.domElement);
	cameras[CAMERA.ORBITAL].position.set(1, 2, -4);

	controls_orbital.target.set(0, 0, 0);
	controls_orbital.enableDamping = false;

	//Camara orbital nave
	controls_orbital_ship = new OrbitControls(cameras[CAMERA.ORBITAL_NAVE], renderer.domElement);
	cameras[CAMERA.ORBITAL_NAVE].position.set(1, 2, -4);

	controls_orbital_ship.target.set(0, 0, 0);
	controls_orbital_ship.enableDamping = false;

	// Camara persona
	cameras[CAMERA.PERSONA].position.set(0, 1.7, 4);
	cameras[CAMERA.PERSONA].rotation.order = 'YXZ';

	window.addEventListener('resize', onResize);
	onResize();
}

function onResize() {
	cameras[activeCamera].aspect = container.offsetWidth / container.offsetHeight;
	cameras[activeCamera].updateProjectionMatrix();

	renderer.setSize(container.offsetWidth, container.offsetHeight);
}

//-----------------------------------------------------
//					ANIMATE
//-----------------------------------------------------

import { Timer } from 'three/addons/misc/Timer.js';
const timer = new Timer();


function animate() {
	requestAnimationFrame(animate);
	sceneManager.animate();

	timer.update();
	const delta = timer.getDelta();

	//ANIMATE SCRIPT
    if (isAnimating && isAnimationDone==false) {
        isAnimationDone = animateScene.animate(delta * animationSpeed);
		
		if (isAnimationDone){
        	isAnimating = false;
			animate_button.textContent = 'Finalized';
        	animate_button.style.backgroundColor = '#444';

			sceneManager.isAnimationDone(isAnimationDone);
			sceneManager.changeShip();
		}
    }

	if(RESTART){
		RESTART=false;
		window.location.reload();
	}

	switch(params.camaraActual){
		case 'COCKPIT' :{
			sceneManager.moveShip(keys);
			break;
		}
		case 'ORBITAL':{
			controls_orbital.update();
			break;
		}
		case 'ORBITAL_NAVE':{
			sceneManager.moveShip(keys);
	        const ship = scene.getObjectByName("ship");		
	        if (ship) {
	            const position = ship.getWorldPosition(new THREE.Vector3());
	            const displacement = position.clone().sub(controls_orbital_ship.target);
	            cameras[CAMERA.ORBITAL_NAVE].position.add(displacement);
	            controls_orbital_ship.target.copy(position);
	            controls_orbital_ship.update();
			}
			break;
		}
		case 'PERSONA': {
	    	movePerson(keys, delta);
	    	break;
	}
	}
	renderer.render(scene, cameras[activeCamera]);
	setInterval(() => {
    console.table({
        DrawCalls: renderer.info.render.calls,
        Triangulos: renderer.info.render.triangles,
        Geometrias: renderer.info.memory.geometries,
        Texturas: renderer.info.memory.textures
    });
	console.log("FPS:", Math.round(1 / delta));
}, 2000000);
}

//--------------------
//   	MAIN
//-------------------

setupThreeJs();
sceneManager = new SceneManager(scene,cameras);
animateScene = new AnimateScene(scene,cameras);
createMenu();
animate();
analyzeTriangles(scene);

/*
const object = scene.getObjectById(20);

object.material = new THREE.MeshBasicMaterial({
    color: 0xff0000,
    side: THREE.DoubleSide
});*/

//---------------------------------------------------------------------------
//								MENU
//---------------------------------------------------------------------------

function createMenu() {
	const gui = new dat.GUI({ width: 300 });


	//CAMARAS
    gui.add(params, 'camaraActual', ['ORBITAL', 'COCKPIT','HANGAR','GRUA','ORBITAL_NAVE','PERSONA'])
        .name('Camera')
        .onChange((value) => {

            activeCamera = CAMERA[value];

            cameras[activeCamera].aspect =
                container.offsetWidth / container.offsetHeight;

            cameras[activeCamera].updateProjectionMatrix();
        });
	
	//ALAS
	gui.add(params,'wingVariants',['GENERIC','BOMBER','ESPECIAL','EXTRA'])
	    .name('Wings Variants')
	    .onChange((value) => {

	        let wingVariant;

	        switch(value){
	            case 'GENERIC':
	                wingVariant = 1;
	                break;
	            case 'BOMBER':
	                wingVariant = 2;
	                break;
	            case 'ESPECIAL':
	                wingVariant = 3;
	                break;
				case 'EXTRA':
	                wingVariant = 4;
	                break;
	        }

	        sceneManager.changeWing(wingVariant);

	        if(isAnimationDone == false){

	            animateScene.removeAnimation();

	            animateScene = new AnimateScene(scene,cameras,wingVariant);
	        }
	    });

	//PROPULSORES	
	gui.add(params, 'engineVariants', ['NONE', 'HEXAGONAL' ,'CIRCULAR'])
        .name('Engines')
        .onChange((value) => {
			switch(value){
				case 'NONE': sceneManager.changeEngine(0);
					break;
				case 'HEXAGONAL': sceneManager.changeEngine(1);
					break;
				case 'CIRCULAR': sceneManager.changeEngine(2);
					break;					
			}
        });
	
	//----------------------------------------
	//      ANIMATE
	//----------------------------------------

	const actions = {
	    animate: () => {
	        isAnimating = !isAnimating;
	    },
	    speed: 1,
		restart: () => {
        window.location.reload();
    },
	};

	//VELOCIDAD
	gui.add(actions, 'speed', {
	    '0.5x': 0.5,
	    '1x': 1,
	    '2x': 2,
	    '4x': 4,
		'16x': 16,
		'complete': 10000,
	})
	.name('Velocidad')
	.onChange((value) => {
	    animationSpeed = value;
	});

	//PLAY / PAUSE
	const controller = gui.add(actions, 'animate').name('');

	const buttonContainer = controller.domElement;

	buttonContainer.innerHTML = '';

	const button = document.createElement('button');

	button.textContent = 'Play';
	button.style.width = '100%';
	button.style.padding = '5px';
	button.style.backgroundColor = '#444';
	button.style.color = 'white';
	button.style.border = 'none';
	button.style.cursor = 'pointer';

	animate_button = button.cloneNode(true);
	animate_button.addEventListener('click', (event) => {
	    event.stopPropagation();

	    isAnimating = !isAnimating;
	    animate_button.textContent = isAnimationDone? 'Finalized' : isAnimating ? 'Pause' : 'Play';
	});

	buttonContainer.appendChild(animate_button);

	//RESTART
	const restart_controller = gui.add(actions, 'restart').name('');
	const restart_buttonContainer = restart_controller.domElement;

	restart_buttonContainer.innerHTML = '';

	const restart_button = button.cloneNode(true);
	restart_button.textContent = 'Restart';

	restart_button.addEventListener('click', (event) => {
	    event.stopPropagation();

	    RESTART = true;
	});

	restart_buttonContainer.appendChild(restart_button);



	//--------------------------------------
	//				ILUMINACION
	//--------------------------------------

	const lightWindow = gui.addFolder('Ilumination');
	lightWindow.add({ intensity: 0.3 }, 'intensity', 0, 10, 0.1)
    .name('Ambient Light')
    .onChange((value) => {
		console.log(value);
        sceneManager.changeIlumination(value);
    });

}


//ANALISIS TRIANGULOS IA

function analyzeTriangles(scene){

    const objects = [];

    scene.traverse((object) => {

        if(object.isMesh){

            const geometry = object.geometry;

            const triangles = geometry.index
                ? geometry.index.count / 3
                : geometry.attributes.position.count / 3;

            objects.push({
                name: object.name || "Sin nombre",
                parent: object.parent?.name || "Sin nombre",
                id: object.id,
                triangles: triangles
            });
        }
    });

    objects.sort((a,b) => b.triangles - a.triangles);

    console.table(objects.slice(0, 20));
}

//------------------------
//    MOVE PERSON
//------------------------

function movePerson(keys, delta) {

    const camera = cameras[CAMERA.PERSONA];

    const speed = 2 * delta;
    const rotation_speed = 1.5 * delta;

    // Rotacion horizontal
    if (keys.arrowleft) camera.rotation.y += rotation_speed;
    if (keys.arrowright) camera.rotation.y -= rotation_speed;

    // Rotacion vertical
    if (keys.arrowup) camera.rotation.x += rotation_speed;
    if (keys.arrowdown) camera.rotation.x -= rotation_speed;

    camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x,-Math.PI / 2 + 0.01, Math.PI / 2 - 0.01);

    // Direccion horizontal de movimiento
    const angle = camera.rotation.y;

    if (keys.w) {
        camera.position.x -= Math.sin(angle) * speed;
        camera.position.z -= Math.cos(angle) * speed;
    }

    if (keys.s) {
        camera.position.x += Math.sin(angle) * speed;
        camera.position.z += Math.cos(angle) * speed;
    }

    if (keys.a) {
        camera.position.x -= Math.cos(angle) * speed;
        camera.position.z += Math.sin(angle) * speed;
    }

    if (keys.d) {
        camera.position.x += Math.cos(angle) * speed;
        camera.position.z -= Math.sin(angle) * speed;
    }

    // LIMITES DEL HANGAR
	const margen = 1;
    camera.position.x = THREE.MathUtils.clamp(camera.position.x,-HANGAR_measures.TOTAL_WIDTH / 2 + margen, HANGAR_measures.TOTAL_WIDTH / 2 - margen);
	camera.position.z = THREE.MathUtils.clamp(camera.position.z,-HANGAR_measures.TOTAL_DEPTH / 2 + margen, HANGAR_measures.TOTAL_DEPTH / 2 - margen);

}