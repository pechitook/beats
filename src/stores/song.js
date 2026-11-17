// Grabación de la canción: estado de la grabación y la lista de canciones grabadas (de esta sesión).
import { defineStore } from 'pinia';
import { reactive } from 'vue';
import { initAudio } from '../audio/engine.js';
import { startSongRecording, stopSongRecording, toMp3 } from '../audio/songRecorder.js';
import { useStudioStore } from './studio.js';

// Los archivos (Blob) quedan fuera de Pinia: solo se necesitan para compartir.
const files = new Map();

export const songFileName = item => (item.name.trim() || 'cancion') + '.' + item.ext;
const fileOf = item => new File([files.get(item.id)], songFileName(item), { type: files.get(item.id).type });

export const useSongStore = defineStore('song', {
  state: () => ({ recording: false, count: 0, list: [] }),
  actions: {
    toggle() {
      initAudio();
      if (this.recording) { stopSongRecording(); this.recording = false; return; }
      if (!window.MediaRecorder) { alert('Este navegador no puede grabar.'); return; }
      startSongRecording(blob => this.addSong(blob));
      this.recording = true;
      const studio = useStudioStore();
      if (!studio.playing) studio.play();
    },
    async addSong(blob) {
      this.count++;
      const item = reactive({
        id: this.count, name: `canción ${this.count}`, url: URL.createObjectURL(blob),
        ext: /mp4/.test(blob.type) ? 'm4a' : /ogg/.test(blob.type) ? 'ogg' : 'webm',
        dl: null, canShare: false,
      });
      this.list.unshift(item);
      let file = blob;
      try { file = await toMp3(blob); item.ext = 'mp3'; } catch (e) { console.warn('No pude convertir a MP3, queda en ' + item.ext, e); }
      files.set(item.id, file);
      item.dl = URL.createObjectURL(file);
      item.canShare = !!(navigator.canShare && navigator.canShare({ files: [fileOf(item)] }));
    },
    share(item) {
      navigator.share({ files: [fileOf(item)], title: item.name }).catch(() => {});
    },
  },
});
