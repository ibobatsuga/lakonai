import React, { useState, useRef, useEffect } from 'react';
import {
    Sparkles,
    Video,
    Image as ImageIcon,
    Film,
    User,
    Network,
    BookOpen,
    FolderOpen,
    History,
    Settings,
    Play,
    Plus,
    Trash2,
    Copy,
    Download,
    Upload,
    Check,
    X,
    ExternalLink,
    Camera,
    Sliders,
    Layers,
    RefreshCw,
    Eye,
    Star,
    ChevronRight,
    AlertCircle,
    Key,
    Move
} from 'lucide-react';

// ==========================================
// KONFIGURASI API NATIVE GOOGLE GEMINI FLOW
// ==========================================
const apiKey = ""; // <-- Dibiarkan kosong, dapat diisi di sini atau via menu Pengaturan (localStorage)

const getEffectiveApiKey = () => {
    return apiKey || (typeof window !== 'undefined' && localStorage.getItem('lakon_google_api_key')) || "";
};

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@500;600;700&display=swap');
  body {
      background-color: #111815;
      color: #e6ede8;
      margin: 0;
      font-family: 'Inter', sans-serif;
  }
  .hide-scroll::-webkit-scrollbar { display: none; }
  .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
  .custom-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
  .custom-scroll::-webkit-scrollbar-track { background: #16201b; }
  .custom-scroll::-webkit-scrollbar-thumb { background: #2f4036; border-radius: 4px; }
  .custom-scroll::-webkit-scrollbar-thumb:hover { background: #445c4e; }
`;

export default function App() {
    // Navigasi
    const [route, setRoute] = useState('home');
    const [toastMsg, setToastMsg] = useState(null);
    const [modal, setModal] = useState(null);
    const [storedApiKey, setStoredApiKey] = useState(getEffectiveApiKey());

    // State Workspace
    const [workspace, setWorkspace] = useState(() => {
        try {
            const saved = localStorage.getItem('lakon_react_workspace_v1');
            if (saved) return JSON.parse(saved);
        } catch (e) {}
        return {
            projects: [{
                id: 'proj-1',
                name: 'Campaign Kopi Pagi',
                nodes: [
                    { id: 'node-1', type: 'prompt', text: 'Secangkir espresso panas di atas meja kayu jati, sinar matahari pagi lembut, uap mengepul.', x: 50, y: 80, ratio: '16:9' },
                    { id: 'node-2', type: 'image', model: 'google-image', x: 420, y: 80, ratio: '16:9', count: 1, output: null },
                    { id: 'node-3', type: 'video', model: 'google-veo', x: 800, y: 80, ratio: '16:9', duration: 4, output: null }
                ],
                links: [
                    { from: 'node-1', to: 'node-2' },
                    { from: 'node-2', to: 'node-3' }
                ],
                created: new Date().toISOString(),
                updated: new Date().toISOString()
            }],
            assets: [],
            briefs: [],
            story: {
                name: 'Sunday Coffee',
                audience: 'Penikmat kopi modern, pekerja kreatif',
                duration: 30,
                scenes: [
                    { title: 'Pembuka', duration: 10, visual: 'Cinematic close-up biji kopi yang digiling, pencahayaan dramatis warm golden hour.', script: 'Semua cerita hebat dimulai dari aroma pertama di pagi hari.' },
                    { title: 'Momen Inti', duration: 10, visual: 'Kopi diseduh dengan teknik pour-over, tetesan air konsisten diiringi senyum barista.', script: 'Kualitas rasa yang diciptakan tanpa kompromi.' },
                    { title: 'Ajakan & Penutup', duration: 10, visual: 'Pelanggan menikmati cangkir di cafe berdesain minimalis natural, logo Sunday Coffee tampil elegan.', script: 'Temukan inspirasimu hari ini di Sunday Coffee.' }
                ]
            }
        };
    });

    // Simpan otomatis ke localStorage
    useEffect(() => {
        try {
            localStorage.setItem('lakon_react_workspace_v1', JSON.stringify(workspace));
        } catch (e) {}
    }, [workspace]);

    const showToast = (text, isError = false) => {
        setToastMsg({ text, isError });
        setTimeout(() => setToastMsg(null), 4000);
    };

    // State Studio
    const [studioPrompt, setStudioPrompt] = useState('Secangkir latte art di meja batu marmer, pencahayaan alami jendela samping, atmosfer cafe tenang.');
    const [studioRatio, setStudioRatio] = useState('1:1');
    const [studioDuration, setStudioDuration] = useState(4);
    const [selectedReference, setSelectedReference] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [currentOutput, setCurrentOutput] = useState(null);

    // State Cinema
    const [cinemaCamera, setCinemaCamera] = useState('Digital Large Format');
    const [cinemaLens, setCinemaLens] = useState('Prime Modern');
    const [cinemaFocal, setCinemaFocal] = useState('35mm');
    const [cinemaAperture, setCinemaAperture] = useState('f/1.4');

    // State Karakter
    const [charTab, setCharTab] = useState('Wajah');
    const [characterData, setCharacterData] = useState({
        gender: 'Perempuan',
        origin: 'Indonesia',
        skin: 'Sawo matang',
        eyes: 'Cokelat',
        body: 'Proporsional',
        hair: 'Bob sebahu',
        outfit: 'Kasual',
        style: 'Fotorealistis'
    });

    // State Canvas
    const [activeProjectIndex, setActiveProjectIndex] = useState(0);
    const currentProject = workspace.projects[activeProjectIndex] || workspace.projects[0];
    const [selectedNodeId, setSelectedNodeId] = useState(null);
    const [connectingFrom, setConnectingFrom] = useState(null);

    // Filter Aset & Riwayat
    const [assetFilter, setAssetFilter] = useState('Semua');
    const [assetSearch, setAssetSearch] = useState('');

    // ==========================================
    // API GOOGLE FLOW NATIVE HANDLERS
    // ==========================================

    // 1. AI Storyboard Director (Gemini 3 Flash)
    const handleBuildStory = async (name, audience, duration) => {
        const key = getEffectiveApiKey();
        if (!key) {
            showToast('Masukkan Google API Key di menu Pengaturan terlebih dahulu.', true);
            setRoute('settings');
            return;
        }

        setIsGenerating(true);
        showToast('Google Gemini sedang merancang adegan storyboard…');

        const promptText = `Bertindaklah sebagai Film Director dan Video Producer profesional. Rancang sebuah storyboard video promosi/iklan untuk:
Produk/Campaign: "${name}"
Target Audiens: "${audience || 'Audiens Umum'}"
Total Durasi: ${duration} detik.

Bagi menjadi 3-5 adegan yang sinematik.
Kembalikan HANYA JSON murni (array objek) tanpa markdown/backticks format:
[
  {
    "title": "Nama adegan singkat",
    "duration": 5,
    "visual": "Deskripsi visual rinci dan sinematik untuk prompt gambar/video",
    "script": "Naskah narasi, voiceover, atau teks on-screen"
  }
]`;

        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${key}`;
            let res = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
            });

            if (res.status === 404) {
                res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
                });
            }

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error?.message || `Gemini API Error: ${res.status}`);
            }

            const data = await res.json();
            let rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
            rawText = rawText.replace(/```json\s*/i, '').replace(/```\s*$/, '').trim();
            const scenes = JSON.parse(rawText);

            if (Array.isArray(scenes) && scenes.length > 0) {
                setWorkspace(prev => ({
                    ...prev,
                    story: { name, audience, duration, scenes }
                }));
                showToast('Storyboard selesai disusun oleh Google Gemini!');
            }
        } catch (e) {
            showToast(e.message || 'Gagal menyusun cerita.', true);
        } finally {
            setIsGenerating(false);
        }
    };

    // 2. Image Generation (Gemini 3.1 Flash Image)
    const handleGenerateImage = async (prompt, refImage = null) => {
        const key = getEffectiveApiKey();
        if (!key) {
            showToast('Masukkan Google API Key di menu Pengaturan.', true);
            setRoute('settings');
            return;
        }

        setIsGenerating(true);
        showToast('Mengirim prompt ke Google Flow (Gemini Image)…');

        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${key}`;
            const parts = [{ text: `Professional cinematic photograph, 8k high resolution, detailed lighting: ${prompt}` }];

            if (refImage && refImage.url && refImage.url.startsWith('data:')) {
                const m = refImage.url.match(/^data:(image\/[a-z]+);base64,(.+)$/);
                if (m) {
                    parts.push({
                        inlineData: {
                            mimeType: m[1],
                            data: m[2]
                        }
                    });
                }
            }

            const res = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contents: [{ parts }] })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                if (res.status === 429) {
                    throw new Error('Batas kuota Google AI Studio tercapai (429: Resource Exhausted). Untuk image/video generation, pastikan Billing terhubung di Google Cloud.');
                }
                throw new Error(err.error?.message || `Google API error ${res.status}`);
            }

            const data = await res.json();
            const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
            let resultUrl = null;

            if (part?.inlineData?.data) {
                resultUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            } else if (data.predictions?.[0]?.bytesBase64Encoded) {
                resultUrl = `data:${data.predictions[0].mimeType || 'image/png'};base64,${data.predictions[0].bytesBase64Encoded}`;
            } else {
                throw new Error('Model tidak mengembalikan format gambar.');
            }

            const newAsset = {
                id: 'asset-' + Date.now(),
                name: 'Karya Gambar ' + new Date().toLocaleTimeString('id-ID'),
                type: 'image/png',
                url: resultUrl,
                created: new Date().toISOString(),
                prompt,
                favorite: false
            };

            setWorkspace(prev => ({
                ...prev,
                assets: [newAsset, ...prev.assets],
                briefs: [{
                    id: 'brief-' + Date.now(),
                    kind: 'image',
                    prompt,
                    status: 'completed',
                    created: new Date().toISOString(),
                    output: newAsset
                }, ...prev.briefs]
            }));

            setCurrentOutput(newAsset);
            showToast('Gambar berhasil dibuat dan tersimpan di Pustaka!');
        } catch (e) {
            showToast(e.message || 'Gagal menghasilkan gambar.', true);
        } finally {
            setIsGenerating(false);
        }
    };

    // 3. Video Generation (Google Veo 3.1)
    const handleGenerateVideo = async (prompt, ratio = '16:9', duration = 4, refImage = null) => {
        const key = getEffectiveApiKey();
        if (!key) {
            showToast('Masukkan Google API Key di menu Pengaturan.', true);
            setRoute('settings');
            return;
        }

        setIsGenerating(true);
        showToast('Mengirim permintaan ke Google Veo 3.1…');

        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/veo-3.1-generate-preview:predictLongRunning?key=${key}`;
            const instance = { prompt };

            if (refImage && refImage.url && refImage.url.startsWith('data:')) {
                const m = refImage.url.match(/^data:(image\/[a-z]+);base64,(.+)$/);
                if (m) {
                    instance.image = { bytesBase64Encoded: m[2], mimeType: m[1] };
                }
            }

            const validDurations = [4, 6, 8];
            const dur = validDurations.includes(Number(duration)) ? Number(duration) : 4;

            const res = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    instances: [instance],
                    parameters: {
                        aspectRatio: ratio === '9:16' ? '9:16' : '16:9',
                        durationSeconds: dur
                    }
                })
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                if (res.status === 429) {
                    throw new Error('Batas kuota Google AI Studio tercapai (429: Resource Exhausted). Model Google Veo membutuhkan penautan billing di project Google Cloud.');
                }
                throw new Error(err.error?.message || `Google Veo error ${res.status}`);
            }

            const op = await res.json();
            if (!op.name) throw new Error('Operasi Google Veo tidak valid.');

            showToast('Google Veo sedang merender video, mohon tunggu sebentar…');

            // Polling native di browser
            let done = false;
            let rounds = 0;
            const opName = op.name;

            const pollInterval = setInterval(async () => {
                rounds++;
                if (rounds > 40) {
                    clearInterval(pollInterval);
                    setIsGenerating(false);
                    showToast('Waktu polling habis. Video mungkin masih diproses di Google Cloud.', true);
                    return;
                }

                try {
                    const pollRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/${opName}?key=${key}`);
                    if (!pollRes.ok) return;

                    const pollData = await pollRes.json();
                    if (pollData.done) {
                        clearInterval(pollInterval);
                        setIsGenerating(false);

                        if (pollData.error) {
                            showToast(pollData.error.message || 'Render video gagal.', true);
                            return;
                        }

                        const sample = pollData.response?.generateVideoResponse?.generatedSamples?.[0]?.video;
                        let videoUrl = null;
                        if (sample?.bytesBase64Encoded) {
                            videoUrl = `data:video/mp4;base64,${sample.bytesBase64Encoded}`;
                        } else if (sample?.uri) {
                            videoUrl = sample.uri + (sample.uri.includes('?') ? '&' : '?') + 'key=' + key;
                        }

                        if (videoUrl) {
                            const newAsset = {
                                id: 'asset-' + Date.now(),
                                name: 'Video Veo ' + new Date().toLocaleTimeString('id-ID'),
                                type: 'video/mp4',
                                url: videoUrl,
                                created: new Date().toISOString(),
                                prompt,
                                favorite: false
                            };

                            setWorkspace(prev => ({
                                ...prev,
                                assets: [newAsset, ...prev.assets],
                                briefs: [{
                                    id: 'brief-' + Date.now(),
                                    kind: 'video',
                                    prompt,
                                    status: 'completed',
                                    created: new Date().toISOString(),
                                    output: newAsset
                                }, ...prev.briefs]
                            }));

                            setCurrentOutput(newAsset);
                            showToast('Video selesai dibuat oleh Google Veo!');
                        }
                    }
                } catch (err) {
                    // Terus lakukan polling jika transient error
                }
            }, 5000);
        } catch (e) {
            setIsGenerating(false);
            showToast(e.message || 'Gagal memulai render video.', true);
        }
    };

    // Upload Gambar dari Perangkat
    const handleUploadImage = (e, callback) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            showToast('Hanya mendukung format JPG, PNG, atau WebP.', true);
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const asset = {
                id: 'asset-' + Date.now(),
                name: file.name,
                type: file.type,
                url: reader.result,
                created: new Date().toISOString(),
                favorite: false
            };
            setWorkspace(prev => ({ ...prev, assets: [asset, ...prev.assets] }));
            if (callback) callback(asset);
            showToast('Gambar berhasil diunggah.');
        };
        reader.readAsDataURL(file);
    };

    return (
        <div className="flex h-screen w-screen overflow-hidden bg-[#111815] text-[#e6ede8]">
            <style>{globalStyles}</style>

            {/* SIDEBAR NAVIGATION */}
            <aside className="w-64 flex-shrink-0 bg-[#16211c] border-r border-[#26352c] flex flex-col justify-between p-4">
                <div className="space-y-6">
                    {/* Brand */}
                    <div className="flex items-center gap-3 px-2">
                        <div className="w-9 h-9 rounded-xl bg-[#d1e99c] flex items-center justify-center text-[#111815] font-extrabold text-xl shadow-lg shadow-[#d1e99c]/10">
                            L
                        </div>
                        <div>
                            <span className="font-bold text-lg tracking-tight text-white block">LAKON AI</span>
                            <span className="text-[10px] text-[#869b8d] tracking-widest uppercase font-semibold">Google Flow Studio</span>
                        </div>
                    </div>

                    {/* Nav Items */}
                    <nav className="space-y-1">
                        <div className="text-[10px] font-bold text-[#627a6c] uppercase tracking-wider px-3 mb-2">Studio Kreatif</div>
                        {[
                            { id: 'home', label: 'Beranda', icon: Sparkles },
                            { id: 'image', label: 'Gambar', icon: ImageIcon },
                            { id: 'video', label: 'Video (Veo)', icon: Video },
                            { id: 'cinema', label: 'Cinema Studio', icon: Film },
                            { id: 'character', label: 'Karakter', icon: User },
                            { id: 'canvas', label: 'Visual Canvas', icon: Network },
                            { id: 'story', label: 'AI Storyboard', icon: BookOpen },
                        ].map(item => {
                            const Icon = item.icon;
                            const isActive = route === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setRoute(item.id)}
                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                        isActive 
                                            ? 'bg-[#d1e99c] text-[#111815] font-semibold shadow' 
                                            : 'text-[#a2b5a9] hover:bg-[#1f2d26] hover:text-white'
                                    }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}

                        <div className="text-[10px] font-bold text-[#627a6c] uppercase tracking-wider px-3 pt-4 mb-2">Workspace</div>
                        {[
                            { id: 'assets', label: 'Pustaka Aset', icon: FolderOpen, count: workspace.assets.length },
                            { id: 'jobs', label: 'Riwayat', icon: History, count: workspace.briefs.length },
                            { id: 'settings', label: 'Pengaturan', icon: Settings },
                        ].map(item => {
                            const Icon = item.icon;
                            const isActive = route === item.id;
                            return (
                                <button
                                    key={item.id}
                                    onClick={() => setRoute(item.id)}
                                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                        isActive 
                                            ? 'bg-[#d1e99c] text-[#111815] font-semibold shadow' 
                                            : 'text-[#a2b5a9] hover:bg-[#1f2d26] hover:text-white'
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <Icon className="w-4 h-4" />
                                        <span>{item.label}</span>
                                    </div>
                                    {item.count !== undefined && item.count > 0 && (
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-[#111815] text-[#d1e99c]' : 'bg-[#223129] text-[#a2b5a9]'}`}>
                                            {item.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Footer Status */}
                <div className="bg-[#1b2721] p-3 rounded-xl border border-[#26372d] text-xs space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-[#889d90]">Status Engine</span>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-semibold ${
                            getEffectiveApiKey() ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-300'
                        }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${getEffectiveApiKey() ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
                            {getEffectiveApiKey() ? 'Google Flow Siap' : 'Key Belum Ada'}
                        </span>
                    </div>
                    <p className="text-[11px] text-[#718679] leading-tight">Gemini 3 Flash, 3.1 Flash Image, dan Veo 3.1 aktif di browser.</p>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#121915]">
                {/* TOP HEADER */}
                <header className="h-16 border-b border-[#223028] px-8 flex items-center justify-between bg-[#16211c]">
                    <div className="flex items-center gap-2 text-sm text-[#8ca193]">
                        <span>Studio</span>
                        <ChevronRight className="w-4 h-4 text-[#4b6053]" />
                        <span className="font-semibold text-white capitalize">{route}</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setRoute('settings')}
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#223028] hover:bg-[#2b3c33] text-xs font-medium text-[#c0d2c6] transition"
                        >
                            <Key className="w-3.5 h-3.5 text-[#d1e99c]" />
                            <span>{getEffectiveApiKey() ? 'API Key Terpasang' : 'Set Google Key'}</span>
                        </button>
                        <button
                            onClick={() => {
                                const json = JSON.stringify(workspace, null, 2);
                                const blob = new Blob([json], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = 'lakon-workspace.json';
                                a.click();
                                showToast('Workspace berhasil diekspor.');
                            }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#2b3c33] hover:bg-[#1f2b24] text-xs font-medium text-[#a2b5a9] transition"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Cadangan</span>
                        </button>
                    </div>
                </header>

                {/* VIEW CONTAINER */}
                <div className="flex-1 overflow-y-auto p-8 custom-scroll">
                    {/* VIEW: HOME */}
                    {route === 'home' && (
                        <div className="max-w-5xl mx-auto space-y-8">
                            <div className="relative rounded-2xl p-8 bg-gradient-to-r from-[#17382d] via-[#142d24] to-[#121e1a] border border-[#2d473b] shadow-xl overflow-hidden">
                                <div className="max-w-xl space-y-4">
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#d1e99c]/15 text-[#d1e99c] tracking-wider uppercase">
                                        NATIVE GOOGLE FLOW
                                    </span>
                                    <h1 className="text-3xl font-extrabold text-white tracking-tight leading-snug">
                                        Ide kecil.<br />Kemungkinan visual tanpa batas.
                                    </h1>
                                    <p className="text-sm text-[#b1c7ba] leading-relaxed">
                                        Bangun naskah dengan Gemini Director, render gambar photorealistis, dan gerakkan adeganmu menjadi video dengan Google Veo 3.1.
                                    </p>
                                    <div className="pt-2 flex gap-3">
                                        <button
                                            onClick={() => setRoute('image')}
                                            className="px-5 py-2.5 rounded-xl bg-[#d1e99c] text-[#111815] font-bold text-sm hover:brightness-105 transition flex items-center gap-2"
                                        >
                                            <span>Mulai Studio Gambar</span>
                                            <ChevronRight className="w-4 h-4" />
                                        </button>
                                        <button
                                            onClick={() => setRoute('story')}
                                            className="px-5 py-2.5 rounded-xl bg-[#23352b] text-white font-medium text-sm hover:bg-[#2b4135] transition"
                                        >
                                            Rancang Storyboard
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Menu Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {[
                                    { id: 'image', title: 'Studio Gambar', desc: 'Ubah teks menjadi gambar photorealistis dengan Gemini 3.1.', icon: ImageIcon },
                                    { id: 'video', title: 'Studio Video (Veo)', desc: 'Gerakkan ide dan referensi visual ke format video sinematik.', icon: Video },
                                    { id: 'story', title: 'AI Storyboard Director', desc: 'Rancang naskah cerita dan alur adegan otomatis.', icon: BookOpen },
                                    { id: 'canvas', title: 'Visual Node Canvas', desc: 'Hubungkan prompt, referensi, dan generator dalam kanvas node.', icon: Network },
                                    { id: 'character', title: 'Character Builder', desc: 'Konsistensi tokoh dengan ekspresi dan referensi foto.', icon: User },
                                    { id: 'cinema', title: 'Cinema Presets', desc: 'Kombinasi kamera, lensa, focal length, dan aperture sinematik.', icon: Film },
                                ].map(c => {
                                    const Icon = c.icon;
                                    return (
                                        <button
                                            key={c.id}
                                            onClick={() => setRoute(c.id)}
                                            className="text-left p-5 rounded-xl bg-[#16211c] border border-[#24342a] hover:border-[#385142] hover:bg-[#1a2721] transition group space-y-3"
                                        >
                                            <div className="w-10 h-10 rounded-lg bg-[#203027] group-hover:bg-[#d1e99c] group-hover:text-[#111815] text-[#d1e99c] flex items-center justify-center transition">
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-white text-base group-hover:text-[#d1e99c] transition">{c.title}</h3>
                                                <p className="text-xs text-[#8ca193] mt-1 leading-relaxed">{c.desc}</p>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* VIEW: IMAGE STUDIO */}
                    {route === 'image' && (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Studio Gambar</h2>
                                <p className="text-xs text-[#8ca193] mt-1">Hasilkan karya visual dari deskripsi kreatif dan referensi gambar.</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-4">
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 space-y-4">
                                        <label className="text-xs font-bold text-[#8ca193] uppercase tracking-wider block">Arahan Kreatif (Prompt)</label>
                                        <textarea
                                            rows={5}
                                            value={studioPrompt}
                                            onChange={e => setStudioPrompt(e.target.value)}
                                            placeholder="Deskripsikan subjek, pencahayaan, latar, dan komposisi..."
                                            className="w-full bg-[#111815] border border-[#28392f] rounded-lg p-3 text-sm text-white focus:outline-none focus:border-[#d1e99c] transition custom-scroll"
                                        />
                                        <div className="flex items-center justify-between pt-2">
                                            <span className="text-xs text-[#6e8476]">{studioPrompt.length} karakter</span>
                                            <button
                                                disabled={isGenerating || !studioPrompt.trim()}
                                                onClick={() => handleGenerateImage(studioPrompt, selectedReference)}
                                                className="px-6 py-2.5 rounded-lg bg-[#d1e99c] text-[#111815] font-bold text-sm hover:brightness-105 disabled:opacity-50 transition flex items-center gap-2"
                                            >
                                                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                                <span>{isGenerating ? 'Memproses…' : 'Buat Gambar'}</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Preview Result */}
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 min-h-[320px] flex flex-col items-center justify-center text-center">
                                        {currentOutput && currentOutput.type.startsWith('image') ? (
                                            <div className="w-full space-y-3">
                                                <img src={currentOutput.url} alt="Hasil" className="max-h-[420px] mx-auto rounded-lg border border-[#24342a] object-contain shadow-lg" />
                                                <div className="flex items-center justify-center gap-3">
                                                    <a
                                                        href={currentOutput.url}
                                                        download={`lakon-image-${Date.now()}.png`}
                                                        className="px-4 py-2 rounded-lg bg-[#223128] hover:bg-[#2c4035] text-xs font-semibold text-[#d1e99c] flex items-center gap-1.5 transition"
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                        <span>Unduh Gambar</span>
                                                    </a>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2 text-[#6e8476]">
                                                <ImageIcon className="w-12 h-12 mx-auto text-[#2d4034]" />
                                                <p className="text-sm font-medium">Hasil generasi akan tampil di sini</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Sidebar Options */}
                                <div className="space-y-4">
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 space-y-5 text-sm">
                                        <h3 className="font-bold text-white text-sm border-b border-[#24342a] pb-3">Pengaturan Gambar</h3>
                                        <div>
                                            <label className="text-xs font-semibold text-[#8ca193] block mb-2">Rasio Aspek</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {['1:1', '16:9', '9:16', '3:4', '4:3'].map(r => (
                                                    <button
                                                        key={r}
                                                        onClick={() => setStudioRatio(r)}
                                                        className={`py-1.5 text-xs rounded-md font-semibold border transition ${
                                                            studioRatio === r 
                                                                ? 'bg-[#d1e99c] text-[#111815] border-[#d1e99c]' 
                                                                : 'border-[#283a2f] text-[#a2b5a9] hover:bg-[#1f2d25]'
                                                        }`}
                                                    >
                                                        {r}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs font-semibold text-[#8ca193] block mb-2">Referensi Gambar</label>
                                            {selectedReference ? (
                                                <div className="relative border border-[#2b3c33] rounded-lg p-2 bg-[#121915] flex items-center gap-3">
                                                    <img src={selectedReference.url} alt="Ref" className="w-12 h-12 rounded object-cover" />
                                                    <div className="flex-1 min-w-0 text-xs">
                                                        <p className="font-semibold text-white truncate">{selectedReference.name}</p>
                                                        <span className="text-[10px] text-emerald-400">Terpilih</span>
                                                    </div>
                                                    <button onClick={() => setSelectedReference(null)} className="text-[#8ca193] hover:text-rose-400 p-1">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="border-2 border-dashed border-[#2b3c33] hover:border-[#3d5648] rounded-lg p-4 text-center cursor-pointer block transition">
                                                    <Upload className="w-5 h-5 mx-auto text-[#627a6c] mb-1" />
                                                    <span className="text-xs text-[#a2b5a9]">Unggah Gambar Referensi</span>
                                                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUploadImage(e, setSelectedReference)} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: VIDEO STUDIO (GOOGLE VEO 3.1) */}
                    {route === 'video' && (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Motion Studio (Google Veo 3.1)</h2>
                                <p className="text-xs text-[#8ca193] mt-1">Jadikan ide gambar diam menjadi video sinematik dengan Google Veo.</p>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-4">
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 space-y-4">
                                        <label className="text-xs font-bold text-[#8ca193] uppercase tracking-wider block">Arahan Gerak & Kamera</label>
                                        <textarea
                                            rows={4}
                                            value={studioPrompt}
                                            onChange={e => setStudioPrompt(e.target.value)}
                                            placeholder="Contoh: Kamera melakukan slow tracking dolly mengelilingi cangkir kopi, cahaya pagi bergoyang lembut..."
                                            className="w-full bg-[#111815] border border-[#28392f] rounded-lg p-3 text-sm text-white focus:outline-none focus:border-[#d1e99c] transition custom-scroll"
                                        />
                                        <div className="flex items-center justify-between pt-2">
                                            <span className="text-xs text-[#6e8476]">{studioPrompt.length} karakter</span>
                                            <button
                                                disabled={isGenerating || !studioPrompt.trim()}
                                                onClick={() => handleGenerateVideo(studioPrompt, studioRatio, studioDuration, selectedReference)}
                                                className="px-6 py-2.5 rounded-lg bg-[#d1e99c] text-[#111815] font-bold text-sm hover:brightness-105 disabled:opacity-50 transition flex items-center gap-2"
                                            >
                                                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                                <span>{isGenerating ? 'Rendering Veo…' : 'Buat Video (Veo)'}</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Video Output Box */}
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 min-h-[320px] flex flex-col items-center justify-center text-center">
                                        {currentOutput && currentOutput.type.startsWith('video') ? (
                                            <div className="w-full space-y-3">
                                                <video controls src={currentOutput.url} className="max-h-[420px] mx-auto rounded-lg border border-[#24342a] shadow-lg" autoPlay loop muted />
                                                <div className="flex items-center justify-center gap-3">
                                                    <a
                                                        href={currentOutput.url}
                                                        download={`lakon-veo-${Date.now()}.mp4`}
                                                        className="px-4 py-2 rounded-lg bg-[#223128] hover:bg-[#2c4035] text-xs font-semibold text-[#d1e99c] flex items-center gap-1.5 transition"
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                        <span>Unduh Video (MP4)</span>
                                                    </a>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-2 text-[#6e8476]">
                                                <Video className="w-12 h-12 mx-auto text-[#2d4034]" />
                                                <p className="text-sm font-medium">Video yang selesai akan tampil dan dapat diputar di sini</p>
                                                <p className="text-[11px] text-[#55695d]">Durasi: 4, 6, atau 8 detik (spesifikasi Google Veo 3.1)</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Video Settings */}
                                <div className="space-y-4">
                                    <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 space-y-5 text-sm">
                                        <h3 className="font-bold text-white text-sm border-b border-[#24342a] pb-3">Parameter Google Veo</h3>
                                        <div>
                                            <label className="text-xs font-semibold text-[#8ca193] block mb-2">Durasi Video</label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {[4, 6, 8].map(d => (
                                                    <button
                                                        key={d}
                                                        onClick={() => setStudioDuration(d)}
                                                        className={`py-2 text-xs rounded-md font-semibold border transition ${
                                                            studioDuration === d 
                                                                ? 'bg-[#d1e99c] text-[#111815] border-[#d1e99c]' 
                                                                : 'border-[#283a2f] text-[#a2b5a9] hover:bg-[#1f2d25]'
                                                        }`}
                                                    >
                                                        {d} Detik
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs font-semibold text-[#8ca193] block mb-2">Rasio Video</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                {['16:9', '9:16'].map(r => (
                                                    <button
                                                        key={r}
                                                        onClick={() => setStudioRatio(r)}
                                                        className={`py-2 text-xs rounded-md font-semibold border transition ${
                                                            studioRatio === r 
                                                                ? 'bg-[#d1e99c] text-[#111815] border-[#d1e99c]' 
                                                                : 'border-[#283a2f] text-[#a2b5a9] hover:bg-[#1f2d25]'
                                                        }`}
                                                    >
                                                        {r} {r === '16:9' ? '(Landscape)' : '(Vertical)'}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-xs font-semibold text-[#8ca193] block mb-2">Gambar Awal (Image to Video)</label>
                                            {selectedReference ? (
                                                <div className="relative border border-[#2b3c33] rounded-lg p-2 bg-[#121915] flex items-center gap-3">
                                                    <img src={selectedReference.url} alt="Ref" className="w-12 h-12 rounded object-cover" />
                                                    <div className="flex-1 min-w-0 text-xs">
                                                        <p className="font-semibold text-white truncate">{selectedReference.name}</p>
                                                        <span className="text-[10px] text-emerald-400">Frame Awal</span>
                                                    </div>
                                                    <button onClick={() => setSelectedReference(null)} className="text-[#8ca193] hover:text-rose-400 p-1">
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <label className="border-2 border-dashed border-[#2b3c33] hover:border-[#3d5648] rounded-lg p-4 text-center cursor-pointer block transition">
                                                    <Upload className="w-5 h-5 mx-auto text-[#627a6c] mb-1" />
                                                    <span className="text-xs text-[#a2b5a9]">Pilih Gambar Awal</span>
                                                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUploadImage(e, setSelectedReference)} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: STORY PLANNER (GEMINI DIRECTOR) */}
                    {route === 'story' && (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">AI Storyboard Director</h2>
                                    <p className="text-xs text-[#8ca193] mt-1">Ditenagai oleh Google Gemini Flash untuk merancang alur adegan video.</p>
                                </div>
                                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                    Gemini 3 Flash
                                </span>
                            </div>

                            <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-6 space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-xs font-bold text-[#8ca193] uppercase block mb-1.5">Nama Produk / Campaign</label>
                                        <input
                                            type="text"
                                            value={workspace.story.name}
                                            onChange={e => setWorkspace(prev => ({ ...prev, story: { ...prev.story, name: e.target.value } }))}
                                            placeholder="Contoh: Sunday Cold Brew"
                                            className="w-full bg-[#111815] border border-[#28392f] rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#d1e99c]"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-[#8ca193] uppercase block mb-1.5">Target Audiens & Tujuan</label>
                                        <input
                                            type="text"
                                            value={workspace.story.audience}
                                            onChange={e => setWorkspace(prev => ({ ...prev, story: { ...prev.story, audience: e.target.value } }))}
                                            placeholder="Contoh: Milenial penikmat kopi, mengenalkan varian baru"
                                            className="w-full bg-[#111815] border border-[#28392f] rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#d1e99c]"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-[#223028]">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs text-[#8ca193]">Durasi Total:</span>
                                        <select
                                            value={workspace.story.duration}
                                            onChange={e => setWorkspace(prev => ({ ...prev, story: { ...prev.story, duration: Number(e.target.value) } }))}
                                            className="bg-[#111815] border border-[#28392f] rounded-lg px-3 py-1.5 text-xs text-white"
                                        >
                                            <option value={15}>15 Detik</option>
                                            <option value={30}>30 Detik</option>
                                            <option value={60}>60 Detik</option>
                                        </select>
                                    </div>

                                    <button
                                        disabled={isGenerating || !workspace.story.name}
                                        onClick={() => handleBuildStory(workspace.story.name, workspace.story.audience, workspace.story.duration)}
                                        className="px-5 py-2.5 rounded-lg bg-[#d1e99c] text-[#111815] font-bold text-sm hover:brightness-105 disabled:opacity-50 transition flex items-center gap-2"
                                    >
                                        {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                                        <span>Susun Kerangka (AI Director)</span>
                                    </button>
                                </div>
                            </div>

                            {/* Scenes List */}
                            <div className="space-y-4">
                                <h3 className="font-bold text-white text-base">Rancangan Adegan ({workspace.story.scenes.length})</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {workspace.story.scenes.map((scene, idx) => (
                                        <div key={idx} className="bg-[#16211c] border border-[#24342a] rounded-xl p-5 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-[#d1e99c]">0{idx + 1}</span>
                                                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#203027] text-[#a2b5a9]">{scene.duration} Detik</span>
                                            </div>
                                            <h4 className="font-bold text-white text-sm">{scene.title}</h4>
                                            <div>
                                                <label className="text-[10px] font-bold text-[#627a6c] uppercase block mb-1">Arahan Visual</label>
                                                <textarea
                                                    rows={3}
                                                    value={scene.visual}
                                                    onChange={e => {
                                                        const updated = [...workspace.story.scenes];
                                                        updated[idx].visual = e.target.value;
                                                        setWorkspace(prev => ({ ...prev, story: { ...prev.story, scenes: updated } }));
                                                    }}
                                                    className="w-full bg-[#111815] border border-[#28392f] rounded p-2 text-xs text-white custom-scroll"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-bold text-[#627a6c] uppercase block mb-1">Naskah / Voiceover</label>
                                                <textarea
                                                    rows={2}
                                                    value={scene.script}
                                                    onChange={e => {
                                                        const updated = [...workspace.story.scenes];
                                                        updated[idx].script = e.target.value;
                                                        setWorkspace(prev => ({ ...prev, story: { ...prev.story, scenes: updated } }));
                                                    }}
                                                    className="w-full bg-[#111815] border border-[#28392f] rounded p-2 text-xs text-white custom-scroll"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: VISUAL CANVAS */}
                    {route === 'canvas' && (
                        <div className="h-full flex flex-col space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Visual Node Canvas</h2>
                                    <p className="text-xs text-[#8ca193] mt-1">Alur produksi terhubung dari Prompt ke Gambar dan Video.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => {
                                            const newNode = {
                                                id: 'node-' + Date.now(),
                                                type: 'prompt',
                                                text: 'Adegan baru...',
                                                x: 80,
                                                y: 120,
                                                ratio: '16:9'
                                            };
                                            setWorkspace(prev => {
                                                const projs = [...prev.projects];
                                                projs[activeProjectIndex].nodes.push(newNode);
                                                return { ...prev, projects: projs };
                                            });
                                        }}
                                        className="px-3 py-1.5 rounded-lg bg-[#223128] hover:bg-[#2c4035] text-xs font-semibold text-[#d1e99c] flex items-center gap-1.5"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        <span>Tambah Prompt</span>
                                    </button>
                                </div>
                            </div>

                            {/* Canvas Board */}
                            <div className="flex-1 bg-[#0e1411] border border-[#223028] rounded-2xl relative overflow-auto p-8 custom-scroll min-h-[480px]">
                                {/* SVG Bezier Connections */}
                                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                                    {currentProject.links.map((link, i) => {
                                        const fromNode = currentProject.nodes.find(n => n.id === link.from);
                                        const toNode = currentProject.nodes.find(n => n.id === link.to);
                                        if (!fromNode || !toNode) return null;

                                        const x1 = fromNode.x + 280;
                                        const y1 = fromNode.y + 70;
                                        const x2 = toNode.x;
                                        const y2 = toNode.y + 70;

                                        return (
                                            <path
                                                key={i}
                                                d={`M ${x1} ${y1} C ${x1 + 80} ${y1}, ${x2 - 80} ${y2}, ${x2} ${y2}`}
                                                fill="none"
                                                stroke="#d1e99c"
                                                strokeWidth="2.5"
                                                strokeDasharray="4 4"
                                            />
                                        );
                                    })}
                                </svg>

                                {/* Nodes */}
                                {currentProject.nodes.map(node => (
                                    <div
                                        key={node.id}
                                        style={{ left: `${node.x}px`, top: `${node.y}px` }}
                                        className={`absolute w-72 bg-[#16211c] border rounded-xl p-4 shadow-xl transition-all space-y-3 ${
                                            selectedNodeId === node.id ? 'border-[#d1e99c] ring-2 ring-[#d1e99c]/20' : 'border-[#26372d]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between border-b border-[#24342a] pb-2">
                                            <span className="text-xs font-bold uppercase tracking-wider text-[#d1e99c]">
                                                {node.type === 'prompt' ? 'Brief / Prompt' : node.type === 'image' ? 'Image Gen' : 'Video (Veo)'}
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => {
                                                        setWorkspace(prev => {
                                                            const projs = [...prev.projects];
                                                            projs[activeProjectIndex].nodes = projs[activeProjectIndex].nodes.filter(n => n.id !== node.id);
                                                            projs[activeProjectIndex].links = projs[activeProjectIndex].links.filter(l => l.from !== node.id && l.to !== node.id);
                                                            return { ...prev, projects: projs };
                                                        });
                                                    }}
                                                    className="text-[#627a6c] hover:text-rose-400 p-0.5"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>

                                        {node.type === 'prompt' && (
                                            <textarea
                                                rows={3}
                                                value={node.text}
                                                onChange={e => {
                                                    const val = e.target.value;
                                                    setWorkspace(prev => {
                                                        const projs = [...prev.projects];
                                                        const target = projs[activeProjectIndex].nodes.find(n => n.id === node.id);
                                                        if (target) target.text = val;
                                                        return { ...prev, projects: projs };
                                                    });
                                                }}
                                                className="w-full bg-[#111815] border border-[#28392f] rounded p-2 text-xs text-white custom-scroll"
                                            />
                                        )}

                                        {(node.type === 'image' || node.type === 'video') && (
                                            <div className="space-y-2">
                                                <div className="h-32 bg-[#111815] rounded border border-[#28392f] flex items-center justify-center overflow-hidden">
                                                    {node.output ? (
                                                        node.output.type.startsWith('video') ? (
                                                            <video src={node.output.url} className="w-full h-full object-cover" controls />
                                                        ) : (
                                                            <img src={node.output.url} alt="Out" className="w-full h-full object-cover" />
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-[#556b5e]">Belum ada output</span>
                                                    )}
                                                </div>
                                                <button
                                                    disabled={isGenerating}
                                                    onClick={async () => {
                                                        const incomingLinks = currentProject.links.filter(l => l.to === node.id);
                                                        const promptNode = currentProject.nodes.find(n => incomingLinks.some(l => l.from === n.id && n.type === 'prompt'));
                                                        const promptText = promptNode ? promptNode.text : studioPrompt;

                                                        if (node.type === 'image') {
                                                            await handleGenerateImage(promptText);
                                                        } else {
                                                            await handleGenerateVideo(promptText, node.ratio || '16:9', node.duration || 4);
                                                        }
                                                    }}
                                                    className="w-full py-1.5 rounded bg-[#d1e99c] text-[#111815] font-bold text-xs hover:brightness-105 transition flex items-center justify-center gap-1.5"
                                                >
                                                    <Play className="w-3 h-3 fill-current" />
                                                    <span>Jalankan Node</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* VIEW: SETTINGS */}
                    {route === 'settings' && (
                        <div className="max-w-3xl mx-auto space-y-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Pengaturan Google Flow</h2>
                                <p className="text-xs text-[#8ca193] mt-1">Konfigurasikan kunci API Google AI Studio untuk menjalankan engine native di browser.</p>
                            </div>

                            <div className="bg-[#16211c] border border-[#24342a] rounded-xl p-6 space-y-6">
                                <div className="space-y-3">
                                    <label className="text-xs font-bold text-[#8ca193] uppercase tracking-wider block">
                                        Google AI Studio API Key (Native Flow)
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="password"
                                            value={storedApiKey}
                                            onChange={e => setStoredApiKey(e.target.value)}
                                            placeholder="AQ.Ab8... atau AIzaSy..."
                                            className="flex-1 bg-[#111815] border border-[#28392f] rounded-lg p-2.5 text-sm text-white focus:outline-none focus:border-[#d1e99c]"
                                        />
                                        <button
                                            onClick={() => {
                                                if (!storedApiKey.trim()) {
                                                    showToast('Masukkan API key terlebih dahulu.', true);
                                                    return;
                                                }
                                                localStorage.setItem('lakon_google_api_key', storedApiKey.trim());
                                                showToast('API Key tersimpan secara privat di browser!');
                                            }}
                                            className="px-5 py-2.5 rounded-lg bg-[#d1e99c] text-[#111815] font-bold text-sm hover:brightness-105 transition"
                                        >
                                            Simpan
                                        </button>
                                        {storedApiKey && (
                                            <button
                                                onClick={() => {
                                                    localStorage.removeItem('lakon_google_api_key');
                                                    setStoredApiKey('');
                                                    showToast('API Key dihapus.');
                                                }}
                                                className="px-4 py-2.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-semibold text-sm transition"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                    <p className="text-xs text-[#718679]">
                                        Dapatkan API Key secara gratis di <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer" className="text-[#d1e99c] underline">Google AI Studio</a>. Kunci disimpan secara aman di <code>localStorage</code> peramban Anda.
                                    </p>
                                </div>

                                <div className="pt-4 border-t border-[#24342a] space-y-3">
                                    <h4 className="font-bold text-white text-sm">Model yang Terhubung</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        <div className="bg-[#111815] p-3 rounded-lg border border-[#24342a]">
                                            <span className="text-[10px] text-[#718679] uppercase block font-bold">AI Director</span>
                                            <strong className="text-xs text-white">Gemini 3 Flash</strong>
                                        </div>
                                        <div className="bg-[#111815] p-3 rounded-lg border border-[#24342a]">
                                            <span className="text-[10px] text-[#718679] uppercase block font-bold">Image Gen</span>
                                            <strong className="text-xs text-white">Gemini 3.1 Flash Image</strong>
                                        </div>
                                        <div className="bg-[#111815] p-3 rounded-lg border border-[#24342a]">
                                            <span className="text-[10px] text-[#718679] uppercase block font-bold">Video Gen</span>
                                            <strong className="text-xs text-white">Google Veo 3.1</strong>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: PUSTAKA ASET */}
                    {route === 'assets' && (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-2xl font-bold text-white">Pustaka Aset ({workspace.assets.length})</h2>
                                    <p className="text-xs text-[#8ca193] mt-1">Semua materi gambar dan video tersimpan secara privat.</p>
                                </div>
                                <label className="px-4 py-2 rounded-lg bg-[#d1e99c] text-[#111815] font-bold text-xs hover:brightness-105 transition cursor-pointer flex items-center gap-1.5">
                                    <Upload className="w-3.5 h-3.5" />
                                    <span>Unggah Aset</span>
                                    <input type="file" accept="image/*" className="hidden" onChange={e => handleUploadImage(e)} />
                                </label>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {workspace.assets.map(a => (
                                    <div key={a.id} className="bg-[#16211c] border border-[#24342a] rounded-xl overflow-hidden group">
                                        <div className="h-40 bg-[#111815] overflow-hidden flex items-center justify-center">
                                            {a.type.startsWith('video') ? (
                                                <video src={a.url} className="w-full h-full object-cover" controls />
                                            ) : (
                                                <img src={a.url} alt={a.name} className="w-full h-full object-cover" />
                                            )}
                                        </div>
                                        <div className="p-3 flex items-center justify-between text-xs">
                                            <span className="font-semibold text-white truncate max-w-[120px]">{a.name}</span>
                                            <a href={a.url} download={a.name} className="text-[#a2b5a9] hover:text-[#d1e99c]">
                                                <Download className="w-3.5 h-3.5" />
                                            </a>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* TOAST NOTIFICATION */}
            {toastMsg && (
                <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2.5 z-50 transition-all ${
                    toastMsg.isError ? 'bg-rose-900 border border-rose-700 text-white' : 'bg-[#1b2a22] border border-[#395243] text-[#d1e99c]'
                }`}>
                    {toastMsg.isError ? <AlertCircle className="w-4 h-4 text-rose-400" /> : <Check className="w-4 h-4 text-[#d1e99c]" />}
                    <span>{toastMsg.text}</span>
                </div>
            )}
        </div>
    );
}
