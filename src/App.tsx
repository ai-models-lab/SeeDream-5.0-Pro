import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Wand2, 
  Download, 
  Search, 
  Plus, 
  RefreshCw, 
  Sliders, 
  FileCode, 
  HelpCircle, 
  Layers, 
  Car, 
  Trash2, 
  Upload, 
  History, 
  ArrowRight, 
  Volume2, 
  Camera, 
  Check, 
  Eye, 
  SlidersHorizontal,
  AlertTriangle,
  Info
} from 'lucide-react';

interface GeneratedItem {
  id: string;
  prompt: string;
  enhancedPrompt?: string;
  imageUrl: string;
  aspectRatio: string;
  imageSize: string;
  model: string;
  timestamp: string;
  style?: string;
  isEdited?: boolean;
}

export default function App() {
  // General State
  const [activeTab, setActiveTab] = useState<'generate' | 'edit'>('generate');
  const [prompt, setPrompt] = useState<string>('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.1-flash-lite-image');
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');
  const [imageSize, setImageSize] = useState<string>('1K');
  const [enhanceStyle, setEnhanceStyle] = useState<string>('cinematic');
  
  // Keyword Search
  const [keywordSearch, setKeywordSearch] = useState<string>('');
  const [activeKeywordCategory, setActiveKeywordCategory] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [selectedKeywordId, setSelectedKeywordId] = useState<string | null>(null);

  // Edit / Image-to-Image State
  const [editBaseImage, setEditBaseImage] = useState<string | null>(null);
  const [editPrompt, setEditPrompt] = useState<string>('');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Status & Outputs
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [loadingPhase, setLoadingPhase] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successTag, setSuccessTag] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultText, setResultText] = useState<string>('');
  const [gallery, setGallery] = useState<GeneratedItem[]>([]);
  const [previewItem, setPreviewItem] = useState<GeneratedItem | null>(null);

  // Keyword Database
  const keywordCategories = {
    A: {
      title: "🎙️ Audio-Visual Synesthesia (Speech & Sound Cues)",
      desc: "Invoke characters expressing specific spoken tone, emotions, or sound contexts in the visuals.",
      keywords: [
        { term: "Zero-Shot Vocal Persona", desc: "Captures characters mid-speech with hyper-realistic mouth, jaw, and cheek tension." },
        { term: "Micro-Inhalation Capture", desc: "Cinematic lighting highlighting delicate breathing, physical sighs, or vocal warmth." },
        { term: "Sub-Harmonic Echo", desc: "Ambient, moody lighting framing acoustic textures, hollow chambers, or soundproof pods." },
        { term: "Emotional Micro-Expression", desc: "Captures granular voice-sync emotion (serene awe, intense whisper, cheerful shout)." },
        { term: "Expressive Singing Synthesis", desc: "Dynamic stage lights reflecting melodic vibrations and vocal breathing breaks." }
      ]
    },
    B: {
      title: "🎬 Cinematic Visuals & Art Styles (Image & Video)",
      desc: "Specify premium cinematic optics, advanced physical simulators, and lighting dynamics.",
      keywords: [
        { term: "Physical Consistency Engine", desc: "Enforces accurate light bounce, physical weight, gravity, and zero digital clipping." },
        { term: "Volumetric Light Ray", desc: "Dust-mote atmosphere, volumetric morning sun beams, or moody fluorescent spill." },
        { term: "85mm Cinematic Depth", desc: "Shallow depth of field with gorgeous circular bokeh and razor-sharp eyelash detail." },
        { term: "Macro Surface Microtexture", desc: "Pristine focus on material fibers, skin pores, condensation droplets, or brushed metal." },
        { term: "60fps Motion Capture", desc: "Dynamic freeze-frame capturing high-speed action (liquid splashes, tire smoke, fire sparks)." }
      ]
    },
    C: {
      title: "🚗 Smart Cockpit & HUD Interfaces (Automotive Overlay)",
      desc: "Generate automotive interiors, dashboard elements, and futuristic AR HUD displays.",
      keywords: [
        { term: "AR-HUD Navigation Overlay", desc: "Holographic green paths, floating 3D speed arrows, and lane guidelines on the windshield." },
        { term: "Multi-Zone Luminescent Interface", desc: "Glossy dual screens emitting ambient cockpit lighting back onto passengers." },
        { term: "Driver Telemetry Hologram", desc: "Lidar-mesh terrain widget floating elegantly over the steering wheel console." },
        { term: "Space-Acoustic Cabin Illumination", desc: "Fiber-optic ambient trim lines pulsing in perfect synchronization with soundwaves." }
      ]
    },
    D: {
      title: "⚡ Performance & Material Rendering (Engineering Cues)",
      desc: "Control computational fidelity, material complexity, and fast-render stylings.",
      keywords: [
        { term: "Sub-Second Streaming Render", desc: "Futuristic digital paint style with clean, speedline backgrounds and raw ink edges." },
        { term: "Quantized Poly-Mesh Texture", desc: "Futuristic carbon-fiber, titanium alloys, and high-tech low-poly structural meshes." },
        { term: "K-V Cache Fluid Synthesis", desc: "Perfect volumetric clouds, fluid dynamics, heat ripples, and highly coherent particles." },
        { term: "Multi-Tenant Cloud Array", desc: "Gleaming hyperscale server racks with pulsing blue cooling pipes and fiber optics." }
      ]
    }
  };

  // Quick Start Templates
  const templates = [
    {
      title: "AR Cockpit",
      prompt: "SeeDream Smart Cockpit interior, futuristic electric sedan, high-tech AR-HUD Navigation Overlay, Driver Telemetry Hologram floating above steering console, Volumetric Light Ray flowing through glass panoramic roof, ultra-realistic 4K",
      category: "Automotive UI"
    },
    {
      title: "Synesthetic Portrait",
      prompt: "Cinematic portrait of a female driver expressing Emotional Micro-Expression of serene awe, Zero-Shot Vocal Persona, 85mm Cinematic Depth, warm golden hour ambient lighting, hyper-realistic macro textures",
      category: "Cinematic"
    },
    {
      title: "Quantum Supercar",
      prompt: "Futuristic supercar drifting on a high-speed neon track, 60fps Motion Capture of physical tire smoke, Physical Consistency Engine driving aerodynamic wind trails, high contrast digital art render",
      category: "Speed"
    }
  ];

  // Load initial gallery from localStorage if exists
  useEffect(() => {
    const saved = localStorage.getItem('seedream_gallery');
    if (saved) {
      try {
        setGallery(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse gallery from localStorage");
      }
    }
  }, []);

  const saveToGallery = (item: GeneratedItem) => {
    const updated = [item, ...gallery];
    setGallery(updated);
    localStorage.setItem('seedream_gallery', JSON.stringify(updated));
  };

  const removeFromGallery = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = gallery.filter(item => item.id !== id);
    setGallery(updated);
    localStorage.setItem('seedream_gallery', JSON.stringify(updated));
    if (previewItem?.id === id) {
      setPreviewItem(null);
    }
  };

  // Append a keyword to the active prompt
  const appendKeyword = (term: string) => {
    const targetPrompt = activeTab === 'generate' ? prompt : editPrompt;
    const separator = targetPrompt ? (targetPrompt.endsWith(',') || targetPrompt.endsWith(', ') ? ' ' : ', ') : '';
    
    if (activeTab === 'generate') {
      setPrompt(prev => prev + separator + term);
    } else {
      setEditPrompt(prev => prev + separator + term);
    }

    setSuccessTag(term);
    setTimeout(() => setSuccessTag(null), 2000);
  };

  // Handle Drag & Drop for Image Editing Base
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage("Please upload a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setEditBaseImage(e.target.result as string);
        setErrorMessage(null);
        setActiveTab('edit'); // switch tab for great flow
      }
    };
    reader.readAsDataURL(file);
  };

  // Optimize Prompt with Gemini 3.5 Flash
  const handleEnhancePrompt = async () => {
    const sourcePrompt = activeTab === 'generate' ? prompt : editPrompt;
    if (!sourcePrompt.trim()) {
      setErrorMessage("Please enter a basic prompt first to optimize.");
      return;
    }

    setIsEnhancing(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: sourcePrompt, style: enhanceStyle })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Enhancement failed.");
      }

      if (activeTab === 'generate') {
        setPrompt(data.enhancedPrompt);
      } else {
        setEditPrompt(data.enhancedPrompt);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to contact Prompt Optimizer server.");
    } finally {
      setIsEnhancing(false);
    }
  };

  // Generate Image
  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setErrorMessage("Please enter a text prompt to generate your image.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    setResultImage(null);
    setResultText('');

    // Dynamic loading status messages
    const phases = [
      "Contacting SeeDream 5.0 Cloud Engine...",
      "Parsing spatial tokens & physical parameters...",
      "Applying Spatio-Temporal Physics Transformer constraints...",
      "Injecting lighting dynamics & texture maps...",
      "Finalizing high-fidelity pixel resolution..."
    ];
    let phaseIndex = 0;
    setLoadingPhase(phases[0]);
    const interval = setInterval(() => {
      phaseIndex = (phaseIndex + 1) % phases.length;
      setLoadingPhase(phases[phaseIndex]);
    }, 2500);

    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          aspectRatio: aspectRatio,
          imageSize: imageSize,
          model: selectedModel
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || "Generation failed.");
      }

      setResultImage(data.imageUrl);
      setResultText(data.text || "");
      
      // Save item to gallery list
      const newItem: GeneratedItem = {
        id: Date.now().toString(),
        prompt: prompt,
        imageUrl: data.imageUrl,
        aspectRatio: aspectRatio,
        imageSize: imageSize,
        model: selectedModel,
        timestamp: new Date().toLocaleTimeString()
      };
      saveToGallery(newItem);
      setPreviewItem(newItem);

    } catch (err: any) {
      clearInterval(interval);
      setErrorMessage(err.message || "Server connection lost. Ensure the API key is active.");
    } finally {
      setIsGenerating(false);
      setLoadingPhase('');
    }
  };

  // Edit / Refine Image
  const handleEdit = async () => {
    if (!editBaseImage) {
      setErrorMessage("Please upload or select an image to use as the base first.");
      return;
    }
    if (!editPrompt.trim()) {
      setErrorMessage("Please provide editing instructions.");
      return;
    }

    setIsGenerating(true);
    setErrorMessage(null);
    setResultImage(null);
    setResultText('');

    const phases = [
      "Analyzing base image compositions...",
      "Mapping local visual pixel arrays...",
      "Aligning natural instructions to structural weights...",
      "Regenerating specified layout elements...",
      "Blending edges and finalizing rendering..."
    ];
    let phaseIndex = 0;
    setLoadingPhase(phases[0]);
    const interval = setInterval(() => {
      phaseIndex = (phaseIndex + 1) % phases.length;
      setLoadingPhase(phases[phaseIndex]);
    }, 2500);

    try {
      const response = await fetch('/api/edit-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: editBaseImage,
          prompt: editPrompt,
          model: selectedModel
        })
      });

      const data = await response.json();
      clearInterval(interval);

      if (!response.ok) {
        throw new Error(data.error || "Image editing failed.");
      }

      setResultImage(data.imageUrl);
      setResultText(data.text || "");

      const newItem: GeneratedItem = {
        id: Date.now().toString(),
        prompt: editPrompt,
        imageUrl: data.imageUrl,
        aspectRatio: "1:1",
        imageSize: "1K",
        model: selectedModel,
        timestamp: new Date().toLocaleTimeString(),
        isEdited: true
      };
      saveToGallery(newItem);
      setPreviewItem(newItem);
    } catch (err: any) {
      clearInterval(interval);
      setErrorMessage(err.message || "Failed to execute image editing on server.");
    } finally {
      setIsGenerating(false);
      setLoadingPhase('');
    }
  };

  // Helper: Trigger manual file click
  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  // Helper: Filter Keywords
  const filteredKeywords = keywordCategories[activeKeywordCategory].keywords.filter(kw => 
    kw.term.toLowerCase().includes(keywordSearch.toLowerCase()) || 
    kw.desc.toLowerCase().includes(keywordSearch.toLowerCase())
  );

  return (
    <div id="seedream-app-root" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-teal-500 selection:text-slate-950">
      
      {/* Top Professional Header */}
      <header id="app-header" className="border-b border-slate-900 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-teal-500/10">
            <Sparkles className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-teal-400 via-indigo-200 to-white bg-clip-text text-transparent">
                SeeDream 5.0 Pro
              </h1>
              <span className="text-[10px] font-semibold bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded-full border border-teal-500/20">
                SANDBOX
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Multimodal AI Research & High-Fidelity Image Synthesis Hub
            </p>
          </div>
        </div>

        {/* Header Metadata Displays */}
        <div className="flex items-center gap-4 text-xs">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-slate-300 font-medium">Server API Status:</span>
            <span className="text-teal-400">Connected</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/60 border border-slate-800">
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-300">Local Cache:</span>
            <span className="text-indigo-400 font-semibold">{gallery.length} iterations</span>
          </div>
        </div>
      </header>

      {/* Error Alert Bar */}
      {errorMessage && (
        <div id="error-banner" className="mx-6 mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm flex items-start gap-3 animate-fade-in">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold">Configuration or API Error: </span>
            {errorMessage}
          </div>
          <button 
            onClick={() => setErrorMessage(null)} 
            className="text-xs hover:text-white underline font-medium shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Floating Success Notification Tag */}
      {successTag && (
        <div id="success-toast" className="fixed bottom-6 right-6 z-50 bg-teal-500 text-slate-950 px-4 py-3 rounded-xl shadow-2xl font-semibold flex items-center gap-2 border border-teal-400/30 animate-bounce">
          <Check className="w-4 h-4 stroke-[3px]" />
          <span>Appended "{successTag}" to prompt!</span>
        </div>
      )}

      {/* Main Sandbox Workspace Layout */}
      <main id="app-workspace" className="flex-1 px-6 py-6 grid grid-cols-1 xl:grid-cols-12 gap-6 max-w-[1600px] mx-auto w-full">
        
        {/* LEFT COLUMN: SeeDream Core Keyword Prompt Library (Col: 3) */}
        <section id="keyword-library-section" className="xl:col-span-3 flex flex-col bg-slate-900/40 border border-slate-900 rounded-2xl p-5 overflow-hidden h-fit">
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-4 h-4 text-teal-400" />
              <h2 className="font-bold text-sm tracking-wide uppercase text-slate-200">SeeDream Keyword Library</h2>
            </div>
            <p className="text-xs text-slate-400">
              Explore professional tokens curated from the SeeDream 5.0 Pro Research. Click any card to append it to your active prompt!
            </p>
          </div>

          {/* Tab Selector for A, B, C, D */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-950 border border-slate-900 mb-4 text-xs">
            {(['A', 'B', 'C', 'D'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => {
                  setActiveKeywordCategory(cat);
                  setSelectedKeywordId(null);
                }}
                className={`py-1.5 rounded font-medium transition ${
                  activeKeywordCategory === cat 
                    ? 'bg-gradient-to-r from-teal-500/20 to-indigo-500/20 text-teal-300 border border-teal-500/30' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                Category {cat}
              </button>
            ))}
          </div>

          {/* Quick Info Box for Selected Category */}
          <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-900 mb-4">
            <p className="text-xs font-semibold text-teal-400 mb-1">
              {keywordCategories[activeKeywordCategory].title}
            </p>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {keywordCategories[activeKeywordCategory].desc}
            </p>
          </div>

          {/* Keyword Search Field */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search category tokens..."
              value={keywordSearch}
              onChange={(e) => setKeywordSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 bg-slate-950 border border-slate-900 rounded-lg text-slate-200 focus:outline-none focus:border-teal-500/50"
            />
          </div>

          {/* Token Card List */}
          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {filteredKeywords.length > 0 ? (
              filteredKeywords.map((kw, idx) => (
                <div
                  key={idx}
                  onClick={() => appendKeyword(kw.term)}
                  onMouseEnter={() => setSelectedKeywordId(kw.term)}
                  onMouseLeave={() => setSelectedKeywordId(null)}
                  className="group p-3 rounded-xl bg-slate-950/40 hover:bg-slate-950 border border-slate-900/60 hover:border-teal-500/30 cursor-pointer transition flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded bg-slate-900 flex items-center justify-center text-[10px] text-slate-500 font-bold group-hover:bg-teal-500/10 group-hover:text-teal-400">
                    +
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-200 group-hover:text-teal-300 transition-colors">
                        {kw.term}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-0.5">
                      {kw.desc}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 text-center py-6">No matching tokens found.</p>
            )}
          </div>

          {/* Quick-Start Prompt Templates */}
          <div className="mt-5 pt-4 border-t border-slate-900">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Quick-Start Blueprints
            </h3>
            <div className="space-y-1.5">
              {templates.map((tpl, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (activeTab === 'generate') {
                      setPrompt(tpl.prompt);
                    } else {
                      setEditPrompt(tpl.prompt);
                    }
                  }}
                  className="w-full text-left p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[11px] text-slate-300 hover:text-white transition flex items-center justify-between"
                >
                  <span className="font-medium truncate mr-2">{tpl.title}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 font-mono">
                    {tpl.category}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CENTER COLUMN: Prompt Editor, Models Config & Action Space (Col: 5) */}
        <section id="prompt-workspace-section" className="xl:col-span-5 flex flex-col gap-6">
          
          {/* Main Action Tabs (Generate vs Edit) */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('generate')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'generate'
                      ? 'bg-slate-950 text-white border border-slate-800'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Wand2 className="w-3.5 h-3.5 text-teal-400" />
                  Text-To-Image
                </button>
                <button
                  onClick={() => setActiveTab('edit')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    activeTab === 'edit'
                      ? 'bg-slate-950 text-white border border-slate-800'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                  Image Refiner & Edit
                </button>
              </div>

              <span className="text-[10px] text-slate-500 font-mono">SeeDream Engine 5.0</span>
            </div>

            {/* TAB CONTENT: TEXT-TO-IMAGE GENERATION */}
            {activeTab === 'generate' && (
              <div id="tab-generate-content" className="flex flex-col gap-4">
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>Enter Your Visual Concept</span>
                    <span className="text-[10px] font-normal text-slate-500">Add tokens from left or type freely</span>
                  </label>
                  <textarea
                    rows={4}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g. Elegant smart cockpit dashboard HUD displaying complex lidar mesh speed parameters, volumetric rays filtering through sunroof, macro texture..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl p-3.5 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-teal-500/40 focus:ring-1 focus:ring-teal-500/20 leading-relaxed transition"
                  />
                </div>
              </div>
            )}

            {/* TAB CONTENT: IMAGE EDITING & REFINEMENT */}
            {activeTab === 'edit' && (
              <div id="tab-edit-content" className="flex flex-col gap-4">
                
                {/* File Upload Stage */}
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-300 mb-1.5">
                    1. Upload or Select Base Image
                  </label>
                  
                  {editBaseImage ? (
                    <div className="relative rounded-xl border border-slate-800 overflow-hidden bg-slate-950 p-2 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img 
                          src={editBaseImage} 
                          alt="Base Edit" 
                          className="w-14 h-14 object-cover rounded-lg border border-slate-800"
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-300">Active Canvas Base</p>
                          <p className="text-[10px] text-slate-500">Ready for regional AI edits</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={triggerFileSelect}
                          className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-xs rounded-lg transition"
                        >
                          Change
                        </button>
                        <button
                          onClick={() => setEditBaseImage(null)}
                          className="p-1.5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={triggerFileSelect}
                      className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition text-center ${
                        dragActive 
                          ? 'border-indigo-500 bg-indigo-500/5' 
                          : 'border-slate-800 bg-slate-950/50 hover:bg-slate-950 hover:border-slate-700'
                      }`}
                    >
                      <Upload className="w-8 h-8 text-indigo-400 animate-bounce" />
                      <div>
                        <p className="text-xs font-bold text-slate-300">Drag & drop your base image here</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">Or click to browse files (JPEG, PNG)</p>
                      </div>
                    </div>
                  )}

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-300 mb-1.5 flex items-center justify-between">
                    <span>2. Describe Changes or Style Overlay</span>
                    <span className="text-[10px] font-normal text-slate-500">What should the AI add or modify?</span>
                  </label>
                  <textarea
                    rows={3}
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder="e.g. can you change the color scheme to neon cyber-blue, and add active speed indicators on the windshield..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl p-3 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/40 focus:ring-1 focus:ring-indigo-500/20 leading-relaxed transition"
                  />
                </div>
              </div>
            )}

            {/* Prompt Enhancement Agent Sub-Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-500/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-teal-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-300">AI Prompt Enhancer</h4>
                  <p className="text-[10px] text-slate-500 leading-relaxed">
                    Let Gemini enrich your raw idea into a physical-consistent cinematic description.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                <select
                  value={enhanceStyle}
                  onChange={(e) => setEnhanceStyle(e.target.value)}
                  className="bg-slate-900 border border-slate-800 text-[11px] rounded px-2.5 py-1 text-slate-300 focus:outline-none focus:border-teal-500"
                >
                  <option value="cinematic">Cinematic 3D</option>
                  <option value="automotive-ui">Automotive HUD Overlay</option>
                  <option value="cyberpunk">Sci-Fi Cyberpunk</option>
                  <option value="anime">Anime / Concept Sketch</option>
                  <option value="digital-art">Futuristic Vector Art</option>
                </select>

                <button
                  onClick={handleEnhancePrompt}
                  disabled={isEnhancing || isGenerating}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-teal-400 hover:text-teal-300 text-[11px] font-bold rounded transition flex items-center gap-1 shrink-0 disabled:opacity-50"
                >
                  {isEnhancing ? (
                    <RefreshCw className="w-3 h-3 animate-spin" />
                  ) : (
                    <Wand2 className="w-3 h-3" />
                  )}
                  Optimize
                </button>
              </div>
            </div>

            {/* ACTION FOOTER */}
            <div className="flex gap-3 mt-2">
              <button
                onClick={activeTab === 'generate' ? handleGenerate : handleEdit}
                disabled={isGenerating || isEnhancing}
                className={`flex-1 py-3 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 disabled:opacity-60 shadow-lg ${
                  activeTab === 'generate'
                    ? 'bg-gradient-to-r from-teal-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white shadow-teal-500/10'
                    : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-indigo-500/10'
                }`}
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing SeeDream Engine...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {activeTab === 'generate' 
                        ? 'Synthesize SeeDream Image' 
                        : 'Render Image Refinement'
                      }
                    </span>
                  </>
                )}
              </button>

              {/* Reset inputs */}
              <button
                onClick={() => {
                  if (activeTab === 'generate') setPrompt('');
                  else {
                    setEditPrompt('');
                    setEditBaseImage(null);
                  }
                  setErrorMessage(null);
                }}
                className="px-3 bg-slate-950 border border-slate-900 hover:bg-slate-900 text-slate-400 hover:text-slate-200 rounded-xl transition"
                title="Clear inputs"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Model Optimization Panel */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-2">
              <Sliders className="w-4 h-4 text-teal-400" />
              <h3 className="font-bold text-xs tracking-wider uppercase text-slate-300">Model Configuration</h3>
            </div>

            {/* Model select */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-slate-400 mb-1 flex items-center gap-1.5">
                  Primary Model Engine
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500 cursor-help" title="Gemini 3.1 Flash Image represents the native high-quality SeeDream engine" />
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="bg-slate-950 border border-slate-900 text-xs rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:border-teal-500"
                >
                  <option value="gemini-3.1-flash-lite-image">Gemini 3.1 Flash Lite (Standard / Speed)</option>
                  <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Ultra-HD / Paid Key)</option>
                </select>
              </div>

              {/* Aspect Ratio */}
              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-slate-400 mb-1">
                  Aspect Ratio Output
                </label>
                <div className="grid grid-cols-5 gap-1 text-center">
                  {['1:1', '3:4', '4:3', '9:16', '16:9'].map((ratio) => (
                    <button
                      key={ratio}
                      type="button"
                      onClick={() => setAspectRatio(ratio)}
                      className={`py-1.5 text-[10px] font-bold rounded-lg border transition ${
                        aspectRatio === ratio
                          ? 'bg-teal-500/10 text-teal-300 border-teal-500/50 font-semibold'
                          : 'bg-slate-950 text-slate-400 border-slate-900 hover:bg-slate-900'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-900">
              {/* Image size */}
              <div className="flex flex-col">
                <label className="text-[11px] font-bold text-slate-400 mb-1 flex items-center justify-between">
                  <span>Output Frame Quality</span>
                  <span className="text-[9px] text-indigo-400 font-mono">Requires Flash Image</span>
                </label>
                <select
                  value={imageSize}
                  onChange={(e) => setImageSize(e.target.value)}
                  disabled={selectedModel === 'gemini-3.1-flash-lite-image'}
                  className="bg-slate-950 border border-slate-900 text-xs rounded-xl px-3 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="512px">512px (Fast draft)</option>
                  <option value="1K">1K (Standard high-res)</option>
                  <option value="2K">2K (Full HD print)</option>
                  <option value="4K">4K (Max detail rendering)</option>
                </select>
              </div>

              {/* Info text */}
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-900 text-[10px] text-slate-500 leading-relaxed">
                <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>
                  High quality sizes like 2K and 4K require an active developer key. The Spatio-Temporal physics engine corrects liquid flow and lens focus automatically.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Interactive Rendering Canvas, Active Image & History (Col: 4) */}
        <section id="rendering-canvas-section" className="xl:col-span-4 flex flex-col gap-6">
          
          {/* Main Rendering Display Box */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex flex-col gap-4 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <div className="flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-indigo-400" />
                <h3 className="font-bold text-xs tracking-wider uppercase text-slate-300">SeeDream Realtime Canvas</h3>
              </div>
              
              {isGenerating && (
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-400 font-semibold uppercase tracking-wider animate-pulse">
                  Rendering...
                </span>
              )}
            </div>

            {/* The Visual Canvas stage */}
            <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-slate-950 border border-slate-900 flex items-center justify-center">
              
              {isGenerating ? (
                /* Dynamic Custom Loading Ring */
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-slate-950/90 z-20">
                  <div className="relative w-16 h-16 mb-4">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-900"></div>
                    <div className="absolute inset-0 rounded-full border-4 border-t-teal-400 border-r-indigo-500 animate-spin"></div>
                  </div>
                  <h4 className="text-xs font-bold text-slate-200">SeeDream Physics Engine</h4>
                  <p className="text-[10px] text-slate-400 leading-relaxed mt-1 max-w-[220px]">
                    {loadingPhase || "Generating high-resolution spatial nodes..."}
                  </p>
                </div>
              ) : null}

              {/* Show selected image or generated result */}
              {resultImage ? (
                <img
                  src={resultImage}
                  alt="Render output"
                  className="w-full h-full object-contain bg-slate-950"
                />
              ) : previewItem ? (
                <img
                  src={previewItem.imageUrl}
                  alt="Render preview"
                  className="w-full h-full object-contain bg-slate-950"
                />
              ) : (
                /* Empty / No Image State */
                <div className="flex flex-col items-center justify-center text-center p-8 gap-3 text-slate-600">
                  <div className="w-16 h-16 rounded-full bg-slate-900/60 flex items-center justify-center border border-slate-800">
                    <ImageIcon className="w-7 h-7 text-slate-500" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400">Sandbox Ready</h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed mt-1 max-w-[200px]">
                      Enter a prompt, append SeeDream keywords, or upload a base image to initiate the visual render.
                    </p>
                  </div>
                </div>
              )}

              {/* Quick Hover Controls for active canvas */}
              {(resultImage || previewItem) && !isGenerating && (
                <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md border border-slate-800 rounded-lg p-2 flex items-center justify-between z-10">
                  <span className="text-[9px] text-slate-400 truncate max-w-[150px] font-mono">
                    {(resultImage ? "Latest Generation" : previewItem?.prompt) || "No prompt"}
                  </span>
                  
                  <div className="flex gap-1">
                    {/* Reuse prompt */}
                    <button
                      onClick={() => {
                        const targetPrompt = resultImage ? prompt : previewItem?.prompt;
                        if (targetPrompt) {
                          setPrompt(targetPrompt);
                          setActiveTab('generate');
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded transition"
                      title="Reuse prompt"
                    >
                      <RefreshCw className="w-3 h-3" />
                    </button>
                    
                    {/* Use as edit base */}
                    <button
                      onClick={() => {
                        const activeUrl = resultImage || previewItem?.imageUrl;
                        if (activeUrl) {
                          setEditBaseImage(activeUrl);
                          setActiveTab('edit');
                        }
                      }}
                      className="p-1 text-slate-400 hover:text-white bg-slate-900 hover:bg-slate-800 rounded transition"
                      title="Use as edit base"
                    >
                      <Layers className="w-3 h-3" />
                    </button>

                    {/* Download */}
                    <a
                      href={resultImage || previewItem?.imageUrl || '#'}
                      download={`seedream-render-${Date.now()}.png`}
                      onClick={(e) => {
                        if (!resultImage && !previewItem?.imageUrl) e.preventDefault();
                      }}
                      className="p-1 text-slate-400 hover:text-teal-400 bg-slate-900 hover:bg-slate-800 rounded transition"
                      title="Download PNG"
                    >
                      <Download className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Generated description output from model (if text is returned) */}
            {resultText && (
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-900 text-[10px] text-slate-400 leading-relaxed">
                <span className="font-bold text-teal-400 block mb-0.5">Model Response Metadata</span>
                {resultText}
              </div>
            )}
          </div>

          {/* Iteration Cache / Generation History */}
          <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 flex flex-col gap-3 flex-1 min-h-[220px]">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <div className="flex items-center gap-1.5">
                <History className="w-4 h-4 text-teal-400" />
                <h3 className="font-bold text-xs tracking-wider uppercase text-slate-300">Iteration History</h3>
              </div>
              <button
                onClick={() => {
                  setGallery([]);
                  setPreviewItem(null);
                  setResultImage(null);
                  localStorage.removeItem('seedream_gallery');
                }}
                disabled={gallery.length === 0}
                className="text-[10px] text-rose-400 hover:text-rose-300 transition font-medium disabled:opacity-40"
              >
                Clear History
              </button>
            </div>

            {/* Gallery Grid */}
            <div className="grid grid-cols-3 gap-2 max-h-[250px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800">
              {gallery.length > 0 ? (
                gallery.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      setPreviewItem(item);
                      setResultImage(null);
                      setPrompt(item.prompt);
                    }}
                    className={`relative aspect-square rounded-lg overflow-hidden cursor-pointer group border transition ${
                      previewItem?.id === item.id 
                        ? 'border-teal-500 scale-95 shadow shadow-teal-500/20' 
                        : 'border-slate-900 hover:border-slate-700'
                    }`}
                  >
                    <img
                      src={item.imageUrl}
                      alt="History item"
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Badge */}
                    {item.isEdited && (
                      <span className="absolute top-1 left-1 bg-purple-500/80 text-[8px] font-bold text-white px-1.5 py-0.5 rounded">
                        REF
                      </span>
                    )}

                    {/* Delete Hover action */}
                    <button
                      onClick={(e) => removeFromGallery(item.id, e)}
                      className="absolute top-1 right-1 p-1 bg-slate-950/80 hover:bg-rose-600 rounded text-slate-400 hover:text-white opacity-0 group-hover:opacity-100 transition z-10"
                      title="Delete iteration"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>

                    {/* Ratio marker */}
                    <span className="absolute bottom-1 right-1 bg-slate-950/80 text-[8px] text-slate-400 font-mono px-1 rounded">
                      {item.aspectRatio}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-3 py-10 flex flex-col items-center justify-center text-center text-slate-600 gap-1">
                  <History className="w-5 h-5 text-slate-700" />
                  <p className="text-[10px]">No previous iterations in this session.</p>
                </div>
              )}
            </div>
          </div>
        </section>

      </main>

      {/* Humble professional footer */}
      <footer id="app-footer" className="mt-auto border-t border-slate-900 bg-slate-950 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] text-slate-500">
        <div>
          <span>© 2026 SeeDream Multimodal AI Laboratory. All research terms, tokenized frameworks, and physical modules are property of SeeDream ecosystem.</span>
        </div>
        <div className="flex gap-4">
          <a href="#" className="hover:text-slate-300">Technical Whitepaper</a>
          <a href="#" className="hover:text-slate-300">Spatio-Temporal Spec</a>
          <a href="#" className="hover:text-slate-300">Terms of Use</a>
        </div>
      </footer>
    </div>
  );
}
