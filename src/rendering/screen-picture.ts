import { MathUtils, Mesh, LinearFilter, PlaneGeometry, ShaderMaterial, Texture, TextureLoader, Vector2, type PerspectiveCamera, type WebGLRenderer } from "three";
import type { PawnLight_T } from "./components/pawn-light-component";

export type PictureLight_T = { ambient: [number, number, number], lights: PawnLight_T[] };

/** A still picture behind the world that covers the whole screen, used instead of the 3D login scene on phones. */
export class ScreenPicture {
    protected readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
    protected readonly texture: Texture;

    /** The picture was taken with this horizontal field of view. A wide screen cuts it from above, as the heroes stand at its bottom. */
    public constructor(url: string, protected readonly horizontalFov: number, onLoad: () => void) {
        this.texture = new TextureLoader().load(url, onLoad);
        this.texture.generateMipmaps = false;
        this.texture.minFilter = LinearFilter;
        this.mesh = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
            uniforms: { map: { value: this.texture }, part: { value: new Vector2(1, 1) } },
            vertexShader: "uniform vec2 part; varying vec2 vUv; void main() { vUv = vec2(0.5 + (uv.x - 0.5) * part.x, uv.y * part.y); gl_Position = vec4(position.xy, 0.5, 1.0); }",
            fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0); }",
            depthTest: false,
            depthWrite: false
        }));
        this.mesh.frustumCulled = false;
    }

    /** Draws with the camera of the world: the engine keeps camera values of the first render for the whole frame. */
    public render(renderer: WebGLRenderer, camera: PerspectiveCamera): void {
        const image = this.texture.image as HTMLImageElement;

        if (!image?.width) return;

        const imageAspect = image.width / image.height, part = this.mesh.material.uniforms.part.value as Vector2;

        part.set(Math.min(1, camera.aspect / imageAspect), Math.min(1, imageAspect / camera.aspect));
        // the hero before the picture is seen through the same part of the same lens
        camera.fov = 2 * MathUtils.RAD2DEG * Math.atan(Math.tan(this.horizontalFov * MathUtils.DEG2RAD / 2) / imageAspect * part.y);
        camera.setViewOffset(camera.aspect, 1, 0, (1 / part.y - 1) / 2, camera.aspect, 1);
        renderer.render(this.mesh, camera);
    }

    public dispose(): void {
        this.texture.dispose();
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
    }
}

export default ScreenPicture;
