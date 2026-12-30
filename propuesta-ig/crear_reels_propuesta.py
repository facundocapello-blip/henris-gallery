#!/usr/bin/env python3
"""
Henris Gallery — Producción de 2 Reels Editoriales 9:16 (1080x1920, 30 fps, H.264 + AAC -14 LUFS)
1) propuesta-ig/reels/reel-01-simulador-escala.mp4 (13.60 s)
2) propuesta-ig/reels/reel-02-oficio-galeria.mp4   (12.00 s)
"""

import math
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(r"C:\Users\fcapello\work\proyectos\Henris")
OV_DIR = ROOT / "propuesta-ig/reels/_overlays"
OUT_DIR = ROOT / "propuesta-ig/reels"
MUSICA = ROOT / "historia-ig/assets/musica.wav"
SFX_WHOOSH = ROOT / "historia-ig/assets/sfx/whoosh.mp3"
SFX_IMPACTO = ROOT / "historia-ig/assets/sfx/impacto.mp3"

W, H, FPS = 1080, 1920, 30
_YY = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
_XX = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :]
_DIAG = (_XX * 0.72 + _YY * 0.28).astype(np.float32)
_WARM = np.array([1.045, 1.032, 1.010], dtype=np.float32)[None, None, :]


def ease_out(x: float) -> float:
    x = min(max(x, 0.0), 1.0)
    return 1.0 - (1.0 - x) ** 3


def ease_in_out(x: float) -> float:
    x = min(max(x, 0.0), 1.0)
    return x * x * (3.0 - 2.0 * x)


def smooth(t: float, a: float, b: float) -> float:
    if b <= a:
        return 1.0 if t >= b else 0.0
    return ease_in_out((t - a) / (b - a))


def load_cover_canvas(path: Path, scale_pad: float = 1.18, align_y: float = 0.5) -> Image.Image:
    """Pre-scales image slightly larger than 1080x1920 so sub-pixel pan/zoom is fast and crisp."""
    im = Image.open(path).convert("RGB")
    iw, ih = im.size
    target_w = int(round(W * scale_pad))
    target_h = int(round(H * scale_pad))
    s = max(target_w / iw, target_h / ih)
    nw, nh = int(round(iw * s)), int(round(ih * s))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - target_w) // 2
    top = int(round((nh - target_h) * align_y))
    return im.crop((left, top, left + target_w, top + target_h))


def sample_camera(canvas_pil: Image.Image, zoom: float = 1.0, pan_x: float = 0.0, pan_y: float = 0.0,
                  light_sweep: float = None) -> np.ndarray:
    """Crops and resizes smoothly from high-res PIL image + optional diagonal afternoon window light glide."""
    cw, ch = canvas_pil.size
    vw = W / zoom
    vh = H / zoom
    cx = cw * 0.5 + pan_x * (cw - vw) * 0.45
    cy = ch * 0.5 + pan_y * (ch - vh) * 0.45
    x0 = max(0.0, min(cw - vw, cx - vw * 0.5))
    y0 = max(0.0, min(ch - vh, cy - vh * 0.5))
    cropped = canvas_pil.crop((x0, y0, x0 + vw, y0 + vh)).resize((W, H), Image.Resampling.BILINEAR)
    arr = np.asarray(cropped, dtype=np.float32)

    if light_sweep is not None:
        center = 0.18 + 0.64 * light_sweep
        band = np.exp(-((_DIAG - center) ** 2) * 19.53125)[:, :, None]
        arr = np.clip(arr * (1.0 + 0.065 * band * _WARM), 0.0, 255.0)

    return arr


def load_overlay(name: str) -> np.ndarray:
    im = Image.open(OV_DIR / name).convert("RGBA")
    return np.asarray(im, dtype=np.float32)


def alpha_composite(base_rgb: np.ndarray, ov_rgba: np.ndarray, opacity: float = 1.0, y_shift: int = 0) -> np.ndarray:
    if opacity <= 0.001:
        return base_rgb
    ov = ov_rgba
    if y_shift != 0:
        shifted = np.zeros_like(ov)
        if y_shift > 0:
            shifted[y_shift:, :, :] = ov[:-y_shift, :, :]
        else:
            s = -y_shift
            shifted[:-s, :, :] = ov[s:, :, :]
        ov = shifted
    a = (ov[:, :, 3:4] / 255.0) * min(max(opacity, 0.0), 1.0)
    return base_rgb * (1.0 - a) + ov[:, :, :3] * a


def encode_frames_with_audio(total_frames: int, frame_fn, video_tmp: Path, final_mp4: Path, af_cmd: list):
    cmd_v = [
        "ffmpeg", "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264", "-preset", "medium", "-crf", "17",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        str(video_tmp)
    ]
    proc = subprocess.Popen(cmd_v, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for idx in range(total_frames):
        t = idx / FPS
        rgb = np.clip(frame_fn(t), 0, 255).astype(np.uint8)
        proc.stdin.write(rgb.tobytes())
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg video encode failed: {rc}")

    subprocess.run(af_cmd + [str(final_mp4)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    video_tmp.unlink(missing_ok=True)

    # Extract poster frame for HTML preview
    poster = final_mp4.with_suffix(".jpg")
    subprocess.run([
        "ffmpeg", "-y", "-ss", "0.6", "-i", str(final_mp4),
        "-frames:v", "1", "-q:v", "2", str(poster)
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f"Created: {final_mp4.name} ({final_mp4.stat().st_size // 1024} KB)")


def build_reel_01():
    dur = 13.60
    total = round(dur * FPS)

    bg_empty = load_cover_canvas(ROOT / "public/images/pared-vacia-consola.webp", scale_pad=1.14, align_y=0.5)
    bg_living = load_cover_canvas(ROOT / "public/images/costa-01-02-ambiente.jpg", scale_pad=1.12, align_y=0.45)

    ov_hook = load_overlay("r1_hook.png")
    ov_small = load_overlay("r1_small_bad.png")
    ov_pet = load_overlay("r1_diptych_petiribi.png")
    ov_neg = load_overlay("r1_diptych_negro.png")
    ov_rob = load_overlay("r1_diptych_roble.png")
    ov_rev = load_overlay("r1_reveal.png")
    ov_end = load_overlay("r1_endcard.png")

    def frame_fn(t: float) -> np.ndarray:
        if t < 8.40:
            p = t / 8.40
            frame = sample_camera(bg_empty, zoom=1.01 + 0.05 * p, pan_x=-0.12 + 0.24 * p, pan_y=0.0, light_sweep=p)

            # 0.00 - 2.30: Hook card
            if t < 2.45:
                op = smooth(t, 0.05, 0.40) * (1.0 - smooth(t, 2.10, 2.45))
                dy = int(round((1.0 - ease_out(min(t / 0.45, 1.0))) * 18))
                frame = alpha_composite(frame, ov_hook, op, y_shift=dy)

            # 2.30 - 4.35: Undersized 32% frame error
            if 2.20 <= t < 4.45:
                op = smooth(t, 2.20, 2.55) * (1.0 - smooth(t, 4.15, 4.45))
                dy = int(round((1.0 - ease_out(min((t - 2.20) / 0.40, 1.0))) * 16))
                frame = alpha_composite(frame, ov_small, op, y_shift=dy)

            # 4.30 - 8.40: 68% Calibrated Diptych + Live Wood Switcher (Petiribi -> Negro -> Roble)
            if t >= 4.25:
                enter_op = smooth(t, 4.25, 4.60)
                dy = int(round((1.0 - ease_out(min((t - 4.25) / 0.42, 1.0))) * 18))
                if t < 6.10:
                    frame = alpha_composite(frame, ov_pet, enter_op, y_shift=dy)
                elif t < 7.20:
                    blend = smooth(t, 6.10, 6.32)
                    frame = alpha_composite(frame, ov_pet, 1.0 - blend)
                    frame = alpha_composite(frame, ov_neg, blend)
                else:
                    blend = smooth(t, 7.20, 7.42)
                    frame = alpha_composite(frame, ov_neg, 1.0 - blend)
                    frame = alpha_composite(frame, ov_rob, blend)
            return frame

        # 8.40 - 11.15: Beat Drop -> Real living room installation
        p_liv = min(max((t - 8.40) / 2.80, 0.0), 1.0)
        frame = sample_camera(bg_living, zoom=1.08 - 0.06 * ease_out(p_liv), pan_x=0.0, pan_y=-0.04 + 0.06 * p_liv,
                              light_sweep=0.25 + 0.55 * p_liv)
        op_rev = smooth(t, 8.55, 8.90) * (1.0 - smooth(t, 10.85, 11.15))
        dy_rev = int(round((1.0 - ease_out(min(max((t - 8.55) / 0.40, 0.0), 1.0))) * 16))
        frame = alpha_composite(frame, ov_rev, op_rev, y_shift=dy_rev)

        # 11.05 - 13.60: End card transition
        if t >= 11.05:
            op_end = smooth(t, 11.05, 11.42)
            frame = alpha_composite(frame, ov_end, op_end)
        return frame

    video_tmp = OUT_DIR / "_tmp_r1.mp4"
    final_mp4 = OUT_DIR / "reel-01-simulador-escala.mp4"
    # Sync musica.wav 6.4s hit to 8.4s reveal by delaying/trimming cleanly, plus subtle whoosh at 4.30s and impact at 8.40s
    af_cmd = [
        "ffmpeg", "-y",
        "-i", str(video_tmp),
        "-ss", "0.0", "-t", str(dur), "-i", str(MUSICA),
        "-i", str(SFX_WHOOSH),
        "-i", str(SFX_IMPACTO),
        "-filter_complex",
        (
            f"[1:a]adelay=2000|2000,apad,atrim=0:{dur},afade=t=in:st=0:d=0.6,afade=t=out:st={dur-1.1:.2f}:d=1.1,volume=0.88[mus];"
            f"[2:a]volume=0.38,adelay=4300|4300[w1];"
            f"[2:a]volume=0.24,adelay=6120|6120[w2];"
            f"[2:a]volume=0.24,adelay=7220|7220[w3];"
            f"[3:a]volume=0.52,adelay=8380|8380[imp];"
            f"[mus][w1][w2][w3][imp]amix=inputs=5:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
        ),
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
        "-shortest"
    ]
    encode_frames_with_audio(total, frame_fn, video_tmp, final_mp4, af_cmd)


def build_reel_02():
    dur = 12.00
    total = round(dur * FPS)

    c_roble = load_cover_canvas(ROOT / "propuesta-ig/grilla/04-fila2-macro-encastre-roble.jpg", scale_pad=1.14, align_y=0.5)
    c_papel = load_cover_canvas(ROOT / "public/images/oficio-papel-310g.webp", scale_pad=1.16, align_y=0.5)
    c_canoa = load_cover_canvas(ROOT / "propuesta-ig/grilla/03-fijado3-canoa-negro-mate.jpg", scale_pad=1.14, align_y=0.5)
    c_muelle = load_cover_canvas(ROOT / "propuesta-ig/grilla/02-fijado2-muelle-living.jpg", scale_pad=1.15, align_y=0.46)

    ov_1 = load_overlay("r2_shot1_roble.png")
    ov_2 = load_overlay("r2_shot2_papel.png")
    ov_3 = load_overlay("r2_shot3_canoa.png")
    ov_4 = load_overlay("r2_shot4_muelle.png")
    ov_end = load_overlay("r2_endcard.png")

    def frame_fn(t: float) -> np.ndarray:
        if t < 2.40:
            p = t / 2.40
            frame = sample_camera(c_roble, zoom=1.01 + 0.06 * ease_out(p), pan_x=-0.08 + 0.16 * p, pan_y=-0.04 + 0.08 * p, light_sweep=p)
            op = smooth(t, 0.10, 0.42) * (1.0 - smooth(t, 2.12, 2.38))
            frame = alpha_composite(frame, ov_1, op, y_shift=int(round((1.0 - ease_out(min(t / 0.42, 1.0))) * 16)))
            return frame

        if t < 4.80:
            p = (t - 2.40) / 2.40
            frame = sample_camera(c_papel, zoom=1.06 - 0.05 * p, pan_x=0.14 - 0.28 * p, pan_y=0.0, light_sweep=0.2 + 0.6 * p)
            op = smooth(t, 2.48, 2.80) * (1.0 - smooth(t, 4.52, 4.78))
            frame = alpha_composite(frame, ov_2, op, y_shift=int(round((1.0 - ease_out(min((t - 2.40) / 0.42, 1.0))) * 16)))
            return frame

        if t < 7.20:
            p = (t - 4.80) / 2.40
            frame = sample_camera(c_canoa, zoom=1.02 + 0.06 * p, pan_x=0.0, pan_y=-0.10 + 0.18 * p, light_sweep=0.15 + 0.7 * p)
            op = smooth(t, 4.88, 5.20) * (1.0 - smooth(t, 6.92, 7.18))
            frame = alpha_composite(frame, ov_3, op, y_shift=int(round((1.0 - ease_out(min((t - 4.80) / 0.42, 1.0))) * 16)))
            return frame

        # 7.20 - 12.00: Sunrise Pier in living room (Section 8 slow dolly-in + afternoon window light glide) -> Endcard
        p = min(max((t - 7.20) / 2.60, 0.0), 1.0)
        frame = sample_camera(c_muelle, zoom=1.01 + 0.075 * ease_in_out(p), pan_x=-0.06 + 0.12 * p, pan_y=0.02 - 0.05 * p,
                              light_sweep=0.10 + 0.80 * p)
        op = smooth(t, 7.30, 7.64) * (1.0 - smooth(t, 9.40, 9.68))
        frame = alpha_composite(frame, ov_4, op, y_shift=int(round((1.0 - ease_out(min(max((t - 7.25) / 0.42, 0.0), 1.0))) * 16)))

        if t >= 9.60:
            op_end = smooth(t, 9.60, 9.96)
            frame = alpha_composite(frame, ov_end, op_end)
        return frame

    video_tmp = OUT_DIR / "_tmp_r2.mp4"
    final_mp4 = OUT_DIR / "reel-02-oficio-galeria.mp4"
    # Sync musica.wav 6.4s drop to 7.2s Sunrise Pier shot (delay 800ms)
    af_cmd = [
        "ffmpeg", "-y",
        "-i", str(video_tmp),
        "-ss", "0.0", "-t", str(dur), "-i", str(MUSICA),
        "-i", str(SFX_WHOOSH),
        "-i", str(SFX_IMPACTO),
        "-filter_complex",
        (
            f"[1:a]adelay=800|800,apad,atrim=0:{dur},afade=t=in:st=0:d=0.5,afade=t=out:st={dur-1.0:.2f}:d=1.0,volume=0.90[mus];"
            f"[2:a]volume=0.25,adelay=2380|2380[w1];"
            f"[2:a]volume=0.25,adelay=4780|4780[w2];"
            f"[3:a]volume=0.48,adelay=7180|7180[imp];"
            f"[mus][w1][w2][imp]amix=inputs=4:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]"
        ),
        "-map", "0:v", "-map", "[aout]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
        "-shortest"
    ]
    encode_frames_with_audio(total, frame_fn, video_tmp, final_mp4, af_cmd)


if __name__ == "__main__":
    build_reel_01()
    build_reel_02()
