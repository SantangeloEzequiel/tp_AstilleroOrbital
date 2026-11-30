
//Seccionamiento de imagenes png del ATLAS hecho con IA, era mas rapido que trabajar con el ATLAS directamente

import * as THREE from 'three';


// ==========================================
// IMPORTS DE IMAGENES
// ==========================================

    
import partesMecanicas_url
    from '../images/grua_mapas_uv/partes_mecanicas.png';

import joint_url
    from '../images/grua_mapas_uv/joint_textures.png';    


// ==========================================
// TEXTURE LOADER
// ==========================================

const textureLoader = new THREE.TextureLoader();


// Todas estas imágenes representan color,
// por eso las cargamos como sRGB.

function loadTexture(url) {

    const texture = textureLoader.load(
        url,

        () => {
            console.log('Textura cargada:', url);
        },

        undefined,

        (error) => {
            console.error('Error cargando textura:', url, error);
        }
    );

    texture.colorSpace = THREE.SRGBColorSpace;

    return texture;
}

// ==========================================
// TEXTURAS
// ==========================================

export const partesMecanicas =
    loadTexture(partesMecanicas_url);

partesMecanicas.wrapS = THREE.RepeatWrapping;
partesMecanicas.wrapT = THREE.RepeatWrapping;

partesMecanicas.repeat.set(1, 1);

partesMecanicas.anisotropy = 16;
partesMecanicas.magFilter = THREE.LinearFilter;
partesMecanicas.minFilter = THREE.LinearMipmapLinearFilter;
partesMecanicas.generateMipmaps = true;

export const joint = 
    loadTexture(joint_url);
    
