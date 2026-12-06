"""Render the original, narrated vertical pilots. No paid API or runtime TTS is used.

Requires FFmpeg, piper-tts==1.9.0, numpy and the separately downloaded
en_US-ljspeech-medium model. Model weights are not distributed with the app.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess
import textwrap
import wave

import numpy as np
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/tomorrow'
OUTPUT = ROOT / 'apps/mobile/assets/videos'
FPS, WIDTH, HEIGHT, RATE = 24, 720, 1280, 22050
SHOTS = {
    'tomorrow-1': ['phone', 'mara', 'desk', 'phone', 'door', 'mara', 'door', 'door'],
    'tomorrow-2': ['door', 'photo', 'photo', 'photo', 'desk', 'desk'],
    'tomorrow-3': ['workshop', 'workshop', 'desk', 'desk', 'mara', 'workshop', 'phone'],
}

def run(args: list[str]) -> None:
    p = subprocess.run(args, capture_output=True, text=True)
    if p.returncode:
        raise RuntimeError(p.stderr[-3500:])

def chunks(text: str) -> list[str]:
    result = []
    for sentence in re.split(r'(?<=[.!?])\s+', text):
        words = sentence.split()
        while words:
            result.append(' '.join(words[:14]))
            words = words[14:]
    return result

def stamp(seconds: float) -> str:
    centiseconds = round(seconds * 100)
    return f'{centiseconds // 360000}:{centiseconds // 6000 % 60:02}:{centiseconds // 100 % 60:02}.{centiseconds % 100:02}'

def subtitle(text: str) -> str:
    safe = text.replace('{', '').replace('}', '').replace('\\', '')
    return r'\N'.join(textwrap.wrap(safe, width=42))

def prepare_scene(voice, episode, scene, index: int, work: Path):
    stem = work / f"{episode['id']}-{index:02}"
    speech = [np.zeros(round(RATE * 0.4), dtype=np.float32)]
    captions = []
    cursor = 0.4
    for part_index, part in enumerate(chunks(scene['text'])):
        wav_path = Path(f'{stem}-speech-{part_index}.wav')
        with wave.open(str(wav_path), 'wb') as f:
            voice.synthesize_wav(part, f, syn_config=SynthesisConfig(length_scale=1.06, normalize_audio=True))
        with wave.open(str(wav_path), 'rb') as f:
            if f.getframerate() != RATE or f.getsampwidth() != 2:
                raise ValueError('Unexpected voice format')
            data = np.frombuffer(f.readframes(f.getnframes()), dtype='<i2').astype(np.float32) / 32768
        duration = len(data) / RATE
        speech.extend([data, np.zeros(round(RATE * 0.12), dtype=np.float32)])
        captions.append((cursor, cursor + duration + 0.08, part))
        cursor += duration + 0.12
    spoken = np.concatenate(speech)
    duration = math.ceil(max(scene['durationSeconds'], len(spoken) / RATE + 0.9) * FPS) / FPS
    n = round(duration * RATE)
    track = np.pad(spoken, (0, n - len(spoken)))
    t = np.arange(n) / RATE
    random = np.random.default_rng(4100 + episode['number'] * 40 + index)
    rain = random.normal(0, 1, n).astype(np.float32)
    rain = rain - np.convolve(rain, np.ones(18) / 18, mode='same')
    ambience = 0.003 * rain + 0.005 * np.sin(2 * np.pi * 110 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * t))
    mixed = track * 0.83 + ambience
    if scene['id'] == 'clock':
        for offset in [duration - 2.2, duration - 1.55, duration - 0.9]:
            start = round(offset * RATE)
            k = np.arange(round(0.18 * RATE)) / RATE
            knock = 0.22 * np.exp(-k * 35) * (np.sin(2 * np.pi * 115 * k) + 0.3 * np.sin(2 * np.pi * 260 * k))
            mixed[start:start + len(k)] += knock[:len(mixed[start:start + len(k)])]
    if scene['id'] == 'handle':
        start = round((duration - 0.7) * RATE)
        k = np.arange(round(0.06 * RATE)) / RATE
        click = 0.14 * random.normal(0, 1, len(k)) * np.exp(-k * 90)
        mixed[start:start + len(k)] += click
    fade = min(round(RATE * 0.2), n // 2)
    mixed[:fade] *= np.linspace(0, 1, fade)
    mixed[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(Path(f'{stem}.wav')), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
        f.writeframes((np.clip(mixed, -0.97, 0.97) * 32767).astype('<i2').tobytes())
    header = '''[Script Info]
ScriptType: v4.00+
PlayResX: 720
PlayResY: 1280
WrapStyle: 0
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: Caption,DejaVu Sans,27,&H00F9F5F2,&H00FFFFFF,&H00201919,&H900C0C10,0,0,0,0,100,100,0,0,3,9,0,2,48,48,155,1
Style: Brand,DejaVu Sans,18,&H00E9D9CE,&H00FFFFFF,&H600C0C10,&H00000000,0,0,0,0,100,100,2,0,1,1,0,7,44,44,40,1
Style: Scene,DejaVu Sans,21,&H00FFBEBE,&H00FFFFFF,&H800C0C10,&H00000000,0,0,0,0,100,100,1,0,1,1,0,2,40,40,80,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
    events = [f"Dialogue: 0,0:00:00.00,{stamp(duration)},Brand,,0,0,0,,TOMORROW HAS MY VOICE\\N{episode['number']:02}  |  {episode['title'].upper()}"]
    events.append(f"Dialogue: 0,0:00:00.00,{stamp(duration)},Scene,,0,0,0,,{scene['title'].upper()}")
    for start, end, text in captions:
        events.append(f'Dialogue: 1,{stamp(start)},{stamp(end)},Caption,,0,0,0,,{subtitle(text)}')
    Path(f'{stem}.ass').write_text(header + '\n'.join(events) + '\n')
    return {'stem': str(stem), 'duration': duration, 'image': str(SOURCE / 'images' / (SHOTS[episode['id']][index] + '.png')), 'scene': scene['id'], 'captions': captions}

def render_scene(spec):
    stem, duration = spec['stem'], spec['duration']
    target = Path(f'{stem}.mp4')
    frames = round(duration * FPS)
    filters = (
        f"zoompan=z='1.02+0.035*on/{frames}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={frames}:s={WIDTH}x{HEIGHT}:fps={FPS},"
        f"ass='{stem}.ass',fade=t=in:st=0:d=0.18,fade=t=out:st={duration-0.18}:d=0.18,format=yuv420p"
    )
    run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-loop', '1', '-i', spec['image'], '-i', f'{stem}.wav',
         '-vf', filters, '-t', str(duration), '-r', str(FPS), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30',
         '-maxrate', '700k', '-bufsize', '1400k', '-profile:v', 'main', '-level:v', '3.1', '-threads', '2',
         '-c:a', 'aac', '-b:a', '80k', '-ar', '44100', '-movflags', '+faststart', str(target)])
    return str(target)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--model', type=Path, required=True)
    parser.add_argument('--work', type=Path, required=True)
    args = parser.parse_args()
    args.work.mkdir(parents=True, exist_ok=True); OUTPUT.mkdir(parents=True, exist_ok=True)
    voice = PiperVoice.load(str(args.model))
    episodes = json.loads((SOURCE / 'episode-scripts.json').read_text())
    prepared = {}
    for episode in episodes:
        prepared[episode['id']] = []
        for index, scene in enumerate(episode['scenes']):
            prepared[episode['id']].append(prepare_scene(voice, episode, scene, index, args.work))
        print(f"Narration ready: {episode['id']}", flush=True)
    all_scenes = [scene for items in prepared.values() for scene in items]
    with ThreadPoolExecutor(max_workers=2) as executor:
        for file in executor.map(render_scene, all_scenes):
            print(f'Rendered {Path(file).name}', flush=True)
    manifest = {}
    for episode in episodes:
        scenes = prepared[episode['id']]
        listing = args.work / (episode['id'] + '-concat.txt')
        listing.write_text(''.join(f"file '{scene['stem']}.mp4'\n" for scene in scenes))
        target = OUTPUT / (episode['id'] + '.mp4')
        run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(listing), '-c', 'copy', '-movflags', '+faststart', str(target)])
        data = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_format', '-show_streams', '-of', 'json', str(target)]))
        streams = data['streams']
        video = next(s for s in streams if s['codec_type'] == 'video'); sound = next(s for s in streams if s['codec_type'] == 'audio')
        if (video['width'], video['height'], video['codec_name'], sound['codec_name']) != (WIDTH, HEIGHT, 'h264', 'aac'):
            raise ValueError('Unexpected video output format')
        manifest[episode['id']] = {'durationSeconds': math.ceil(float(data['format']['duration'])), 'actualDurationSeconds': float(data['format']['duration']),
            'width': WIDTH, 'height': HEIGHT, 'frameRate': FPS, 'videoCodec': 'h264', 'audioCodec': 'aac', 'language': 'en', 'captions': 'burned-in',
            'sceneCount': len(scenes), 'sha256': hashlib.sha256(target.read_bytes()).hexdigest(), 'bytes': target.stat().st_size}
        print(json.dumps({'episode':episode['id'], **manifest[episode['id']]}), flush=True)
    manifest_path = ROOT / 'apps/mobile/src/data/video-manifest.json'
    manifest_path.write_text(json.dumps(manifest, indent=2) + '\n')
    print('All three audiovisual pilots are ready.', flush=True)

if __name__ == '__main__':
    main()
