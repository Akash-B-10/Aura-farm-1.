import asyncio
import json
import os
import edge_tts

OUT_DIR = "audio"
os.makedirs(OUT_DIR, exist_ok=True)

LINES = [
    ("01_narrator.mp3", 0.0, "en-US-GuyNeural", "+0%", "-2Hz",
     "In this town, you get your spirit animal at eighteen."),
    ("02_narrator.mp3", 6.0, "en-US-GuyNeural", "+2%", "-2Hz",
     "Lions. Phoenixes. Wolves of fire. Jack? He got a black pebble of smoke."),
    ("03_soul.mp3", 14.5, "en-US-ChristopherNeural", "-18%", "-18Hz",
     "I am here. If you need me, just say Odin."),
    ("04_bully.mp3", 21.0, "en-US-AndrewNeural", "+12%", "+4Hz",
     "A rock? Bro brought a hotdog to a god's awakening!"),
    ("05_narrator.mp3", 28.0, "en-US-GuyNeural", "-8%", "-4Hz",
     "They laughed until Jack stopped smiling."),
    ("06_jack.mp3", 34.0, "en-US-EricNeural", "-15%", "-10Hz",
     "Odin."),
    ("07_rival.mp3", 53.5, "en-US-RogerNeural", "-5%", "+2Hz",
     "Forgive us, my king."),
    ("08_dragon.mp3", 60.0, "en-US-ChristopherNeural", "-22%", "-22Hz",
     "You laughed at a man holding a hotdog, while standing in the shadow of the One who wrote your sky. Kneel. Not because I arrived. Because he stopped holding back.")
]

async def main():
    manifest = []
    for filename, start_sec, voice, rate, pitch, text in LINES:
        out_path = os.path.join(OUT_DIR, filename)
        communicate = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
        await communicate.save(out_path)
        manifest.append({"file": out_path, "start_sec": start_sec})
        print(f"Generated {out_path} @ {start_sec}s")

    with open(os.path.join(OUT_DIR, "vo_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

if __name__ == "__main__":
    asyncio.run(main())
