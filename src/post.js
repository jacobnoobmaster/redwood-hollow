import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function createPost(renderer, scene, camera) {
  let composer = null;
  let bokeh = null;
  let bloom = null;
  let enabled = false;

  try {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(
      { x: window.innerWidth, y: window.innerHeight },
      0.32,
      0.45,
      0.86
    );
    composer.addPass(bloom);
    bokeh = new BokehPass(scene, camera, {
      focus: 7.5,
      aperture: 0.00018,
      maxblur: 0.0035,
    });
    composer.addPass(bokeh);
    composer.addPass(new OutputPass());
    enabled = true;
  } catch {
    enabled = false;
  }

  return {
    resize(w, h) {
      if (composer) composer.setSize(w, h);
    },
    render(lowQuality, focusDist) {
      if (enabled && !lowQuality && composer) {
        if (bokeh?.uniforms?.focus) {
          bokeh.uniforms.focus.value = focusDist;
        }
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    },
  };
}
