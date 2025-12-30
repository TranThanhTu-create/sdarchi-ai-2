
import React, { useState, useCallback } from 'react';
import { RoomType, DesignStyle, DesignSuggestion, DesignFormData } from './types';
import { generateInteriorDesigns, editInteriorDesign } from './services/geminiService';

// --- Thành phần hỗ trợ ---

const LoadingOverlay: React.FC<{ message: string }> = ({ message }) => (
  <div className="fixed inset-0 bg-[#020617]/95 backdrop-blur-md z-50 flex items-center justify-center p-4">
    <div className="bg-[#0F172A] rounded-[2.5rem] p-12 max-w-md w-full text-center shadow-[0_0_60px_rgba(0,163,255,0.2)] border border-[#00A3FF]/20">
      <div className="relative w-24 h-24 mx-auto mb-10">
        <div className="absolute inset-0 rounded-full border-4 border-[#00A3FF]/10 border-t-[#00A3FF] animate-spin"></div>
        <div className="absolute inset-3 bg-[#020617] rounded-full flex items-center justify-center">
          <svg className="w-10 h-10 text-[#00A3FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </div>
      </div>
      <h3 className="text-3xl font-black text-white mb-4 tracking-tight neon-text-glow">Sdarchi AI</h3>
      <p className="text-slate-400 text-sm leading-relaxed font-medium mb-6">{message}</p>
      <div className="text-[10px] text-[#00A3FF] font-black uppercase tracking-[0.3em] opacity-80">Đang kiến tạo không gian xanh dương</div>
    </div>
  </div>
);

const Header: React.FC<{ onReset: () => void }> = ({ onReset }) => (
  <header className="bg-[#020617]/70 backdrop-blur-xl border-b border-white/5 sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
      <div className="flex items-center gap-4 cursor-pointer group" onClick={onReset}>
        <div className="flex flex-col">
          <span className="text-2xl font-black text-white tracking-tighter leading-none">
            Sdarchi <span className="text-[#00A3FF] neon-text-glow">AI</span>
          </span>
          <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mt-1">KIẾN TRÚC & NỘI THẤT</span>
        </div>
      </div>
      <nav className="hidden md:flex gap-10 items-center">
        <a href="https://sdarchi.com.vn/" target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-[#00A3FF] font-bold transition-all uppercase text-xs tracking-widest">Dự án</a>
        <button onClick={onReset} className="text-slate-400 hover:text-white font-bold transition-all uppercase text-xs tracking-widest flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          Bắt đầu lại
        </button>
        <a href="http://zalo.me/0333357076" target="_blank" rel="noopener noreferrer" className="bg-[#00A3FF]/10 text-[#00A3FF] px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#00A3FF] hover:text-white transition-all border border-[#00A3FF]/30">Liên hệ</a>
      </nav>
    </div>
  </header>
);

const App: React.FC = () => {
  const initialFormData: DesignFormData = {
    roomType: RoomType.LivingRoom,
    style: DesignStyle.Modern,
    budget: '200',
    image: null,
  };

  const [formData, setFormData] = useState<DesignFormData>(initialFormData);
  const [suggestions, setSuggestions] = useState<DesignSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [selectedDesign, setSelectedDesign] = useState<DesignSuggestion | null>(null);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Link Zalo cập nhật theo yêu cầu
  const ZALO_LINK = "https://zalo.me/g/exlpxk125";

  const handleReset = useCallback(() => {
    if (suggestions.length > 0 || formData.image) {
      if (!window.confirm("Bạn muốn quay lại trang chủ và bắt đầu một thiết kế mới?")) return;
    }
    setFormData(initialFormData);
    setSuggestions([]);
    setSelectedDesign(null);
    setEditPrompt('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [suggestions.length, formData.image]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData(prev => ({ ...prev, image: reader.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!formData.image) {
      alert("Vui lòng tải lên hình ảnh căn phòng của bạn!");
      return;
    }

    setIsLoading(true);
    setLoadingMessage("Sdarchi AI đang bài trí không gian nội thất...");
    
    try {
      const budgetVal = parseFloat(formData.budget);
      const displayBudget = budgetVal >= 1000 ? "Trên 1 Tỷ VNĐ" : `${formData.budget} Triệu VNĐ`;
      
      const results = await generateInteriorDesigns(
        formData.image,
        formData.roomType,
        formData.style,
        displayBudget,
        3
      );

      const mappedSuggestions: DesignSuggestion[] = results.map((res, index) => ({
        id: `int-${Date.now()}-${index}`,
        imageUrl: res.imageUrl,
        title: `${formData.roomType}: ${formData.style}`,
        description: res.description,
        estimatedCost: displayBudget
      }));

      setSuggestions(mappedSuggestions);
      setSelectedDesign(null); 
      setTimeout(() => document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' }), 300);
    } catch (error) {
      console.error(error);
      alert("Hệ thống đang bận. Vui lòng thử lại.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditDesign = async () => {
    if (!selectedDesign || !editPrompt.trim()) return;
    setIsEditing(true);
    setLoadingMessage(`Đang thay đổi chi tiết nội thất...`);
    try {
      const updatedUrl = await editInteriorDesign(selectedDesign.imageUrl, editPrompt);
      if (updatedUrl) {
        const updated = { ...selectedDesign, imageUrl: updatedUrl };
        setSelectedDesign(updated);
        setSuggestions(prev => prev.map(s => s.id === selectedDesign.id ? updated : s));
        setEditPrompt('');
      }
    } catch (error) {
      alert("Không thể chỉnh sửa. Thử lại sau.");
    } finally {
      setIsEditing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#020617]">
      <Header onReset={handleReset} />

      <main className="flex-grow max-w-7xl mx-auto px-4 py-16 w-full relative">
        {/* Intro */}
        <section className="text-center mb-24 relative">
          <div className="inline-block px-6 py-2 mb-8 rounded-full bg-[#00A3FF]/10 border border-[#00A3FF]/30 text-[#00A3FF] text-[10px] font-black tracking-[0.3em] uppercase backdrop-blur-md">
            Sdarchi AI SOLUTION
          </div>
          <h1 className="text-7xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-none">
            Transform Your <br/><span className="text-[#00A3FF] neon-text-glow italic">Space With AI</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            Giải pháp thiết kế nội thất tự động hóa hàng đầu. Biến những ý tưởng sơ khai thành không gian sống đẳng cấp chỉ trong giây lát.
          </p>
        </section>

        {/* Form Container */}
        <section className="grid lg:grid-cols-2 gap-16 mb-32 items-stretch">
          <div className="bg-[#0F172A]/50 backdrop-blur-2xl p-12 rounded-[3.5rem] shadow-2xl border border-white/5">
            <h2 className="text-2xl font-black mb-12 flex items-center gap-4 text-white">
              <span className="flex items-center justify-center bg-[#00A3FF] text-white w-10 h-10 rounded-2xl text-lg font-black shadow-[0_0_20px_rgba(0,163,255,0.5)]">1</span>
              Cấu hình không gian
            </h2>
            
            <div className="space-y-10">
              <div className="relative group">
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" id="room-upload" />
                <label htmlFor="room-upload" className={`flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed rounded-[3rem] cursor-pointer transition-all duration-500 ${formData.image ? 'border-[#00A3FF] bg-[#00A3FF]/5 shadow-[0_0_40px_rgba(0,163,255,0.1)]' : 'border-white/10 bg-black/20 hover:border-[#00A3FF]/50'}`}>
                  {formData.image ? (
                    <img src={formData.image} alt="Preview" className="h-full w-full object-cover rounded-[3rem]" />
                  ) : (
                    <div className="text-center p-10">
                      <div className="w-20 h-20 bg-[#1E293B] rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 text-[#00A3FF] border border-white/10 group-hover:scale-110 transition-transform">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      </div>
                      <p className="text-white font-black text-xl">Tải ảnh hiện trạng</p>
                      <p className="text-slate-500 text-sm mt-2">Dạng khung ngang 16:9 để có kết quả tốt nhất</p>
                    </div>
                  )}
                </label>
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-[#00A3FF] uppercase tracking-widest ml-2">Loại phòng</label>
                  <div className="relative">
                    <select className="w-full px-8 py-5 bg-[#1E293B]/50 border border-white/10 rounded-2xl font-bold text-white appearance-none focus:border-[#00A3FF] outline-none transition-colors" value={formData.roomType} onChange={e => setFormData(p => ({...p, roomType: e.target.value as RoomType}))}>
                      {Object.values(RoomType).map(t => <option key={t} value={t} className="bg-[#020617]">{t}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-[#00A3FF] uppercase tracking-widest ml-2">Phong cách</label>
                  <div className="relative">
                    <select className="w-full px-8 py-5 bg-[#1E293B]/50 border border-white/10 rounded-2xl font-bold text-white appearance-none focus:border-[#00A3FF] outline-none transition-colors" value={formData.style} onChange={e => setFormData(p => ({...p, style: e.target.value as DesignStyle}))}>
                      {Object.values(DesignStyle).map(s => <option key={s} value={s} className="bg-[#020617]">{s}</option>)}
                    </select>
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-8 bg-black/30 p-10 rounded-[2.5rem] border border-white/5">
                <div className="flex justify-between items-end">
                  <label className="text-[10px] font-black text-[#00A3FF] uppercase tracking-widest">Dự toán ngân sách</label>
                  <div className="text-right">
                    <span className="text-5xl font-black text-white">{formData.budget}</span>
                    <span className="text-xl font-black text-[#00A3FF] ml-2">{parseFloat(formData.budget) >= 1000 ? 'Tỷ' : 'Triệu'}</span>
                  </div>
                </div>
                <input type="range" min="50" max="2000" step="50" value={formData.budget} onChange={e => setFormData(p => ({...p, budget: e.target.value}))} className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#00A3FF]" />
              </div>

              <button onClick={handleGenerate} disabled={isLoading} className="w-full bg-[#00A3FF] hover:bg-[#00D1FF] text-white font-black py-7 rounded-[2.5rem] transition-all duration-300 shadow-[0_15px_40px_rgba(0,163,255,0.4)] text-xl flex items-center justify-center gap-4 group">
                {isLoading ? 'HỆ THỐNG ĐANG XỬ LÝ...' : 'PHÁC THẢO 3 PHƯƠNG ÁN'}
                <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center py-10">
            <h3 className="text-5xl font-black mb-10 leading-tight">Phân Tích & <br/><span className="text-[#00A3FF] neon-text-glow italic">Tối Ưu Hoá 3D.</span></h3>
            <p className="text-slate-400 mb-12 text-xl leading-relaxed font-medium">
              Sdarchi AI sử dụng mô hình học máy tiên tiến để hiểu không gian của bạn, từ đó đề xuất giải pháp nội thất hài hòa giữa thẩm mỹ và công năng.
            </p>
            <div className="space-y-10">
              {[
                { t: 'Smart Layout Planning', d: 'Tối ưu hóa vị trí đồ dùng dựa trên luồng di chuyển và công năng phòng.' },
                { t: 'PBR Materials', d: 'Sử dụng hệ thống vật liệu thực tế với độ phản xạ và cấu trúc chính xác.' },
                { t: 'Cinematic Lighting', d: 'Mô phỏng ánh sáng tự nhiên và đèn trang trí theo thời gian thực.' }
              ].map((item, i) => (
                <div key={i} className="flex gap-8 items-start group">
                  <div className="bg-[#00A3FF]/10 p-4 rounded-2xl border border-[#00A3FF]/30 text-[#00A3FF] group-hover:bg-[#00A3FF] group-hover:text-white transition-all duration-300">
                    <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <div>
                    <h4 className="font-black text-white text-2xl mb-1">{item.t}</h4>
                    <p className="text-sm text-slate-500 font-medium">{item.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Results Section */}
        {suggestions.length > 0 && (
          <section id="results-section" className="mb-40 animate-in fade-in slide-in-from-bottom-20 duration-1000">
            <div className="text-center mb-20">
              <h2 className="text-6xl font-black text-white mb-6 tracking-tight neon-text-glow">Kết Quả Phân Tích AI</h2>
              <p className="text-slate-500 font-medium">Chọn một phương án để bắt đầu tùy chỉnh chi tiết hoặc nhận báo giá.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              {suggestions.map((s, idx) => (
                <div key={s.id} className={`group glass-panel rounded-[3.5rem] overflow-hidden shadow-2xl border-2 transition-all duration-500 cursor-pointer ${selectedDesign?.id === s.id ? 'border-[#00A3FF] scale-[1.05] shadow-[0_0_50px_rgba(0,163,255,0.2)]' : 'border-white/5'}`} onClick={() => setSelectedDesign(s)}>
                  <div className="aspect-video relative overflow-hidden">
                    <img src={s.imageUrl} alt={s.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute top-6 left-6">
                       <div className="bg-[#00A3FF] text-white px-5 py-2 rounded-xl text-[10px] font-black uppercase shadow-2xl">Option {idx + 1}</div>
                    </div>
                  </div>
                  <div className="p-10 text-center">
                    <h3 className="text-2xl font-black text-white mb-3">{s.title}</h3>
                    <p className="text-slate-400 mb-8 italic text-sm line-clamp-2 leading-relaxed">"{s.description.split('.')[0]}."</p>
                    <button className={`w-full font-black py-5 rounded-2xl transition-all duration-300 ${selectedDesign?.id === s.id ? 'bg-[#00A3FF] text-white' : 'bg-[#00A3FF]/10 text-[#00A3FF] hover:bg-[#00A3FF] hover:text-white'}`}>
                      {selectedDesign?.id === s.id ? 'ĐANG LỰA CHỌN' : 'XEM BẢN VẼ'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Detail Editor */}
        {selectedDesign && (
          <section className="mb-40 animate-in slide-in-from-bottom-12 duration-700">
            <div className="glass-panel rounded-[4.5rem] p-6 border border-white/5 overflow-hidden shadow-3xl">
               <div className="grid lg:grid-cols-5">
                  <div className="lg:col-span-3 p-8">
                    <div className="relative rounded-[3.5rem] overflow-hidden aspect-video shadow-2xl bg-black border border-white/5">
                       <img src={selectedDesign.imageUrl} alt="Detail" className="w-full h-full object-contain" />
                       {isEditing && (
                         <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-xl flex flex-col items-center justify-center">
                            <div className="w-16 h-16 border-4 border-[#00A3FF]/20 border-t-[#00A3FF] rounded-full animate-spin mb-6"></div>
                            <span className="text-white font-black text-2xl tracking-widest uppercase">Updating Design...</span>
                         </div>
                       )}
                    </div>
                  </div>
                  <div className="lg:col-span-2 p-14 flex flex-col justify-center">
                    <div className="mb-10">
                      <h3 className="text-4xl font-black text-white mb-4 tracking-tight">Tùy biến <span className="text-[#00A3FF]">chi tiết</span></h3>
                      <p className="text-slate-500 font-medium">Nhập yêu cầu thay đổi (màu sắc, vật liệu, đồ dùng) cho phương án này.</p>
                    </div>
                    <textarea className="w-full px-8 py-6 bg-black/40 border border-white/10 rounded-[2.5rem] focus:border-[#00A3FF] h-48 resize-none text-white font-bold outline-none placeholder:text-slate-700 transition-all" placeholder="Ví dụ: Thay đổi sàn sang gỗ Walnut tối màu, bộ sofa chuyển sang bọc da màu trắng kem..." value={editPrompt} onChange={e => setEditPrompt(e.target.value)}></textarea>
                    <div className="flex flex-col gap-5 mt-10">
                       <button onClick={handleEditDesign} disabled={isEditing || !editPrompt.trim()} className="w-full bg-[#00A3FF] text-white font-black py-6 rounded-[2rem] hover:bg-[#00D1FF] transition-all duration-300 disabled:opacity-20 shadow-xl uppercase tracking-widest text-lg">CẬP NHẬT PHIÊN BẢN MỚI</button>
                       <button onClick={() => window.open(ZALO_LINK, '_blank')} className="w-full bg-white/5 text-[#00A3FF] font-black py-6 rounded-[2rem] hover:bg-[#00A3FF] hover:text-white transition-all duration-300 border border-[#00A3FF]/30 uppercase tracking-widest text-sm flex items-center justify-center gap-3">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.477 2 2 5.918 2 10.75c0 2.82 1.554 5.318 3.96 6.944l-.367 1.833a.75.75 0 001.06.848l2.257-1.128c.983.315 2.03.486 3.09.486 5.523 0 10-3.918 10-8.75S17.523 2 12 2z"/></svg>
                        TƯ VẤN THI CÔNG TRỰC TIẾP
                       </button>
                    </div>
                  </div>
               </div>
            </div>
          </section>
        )}

        {/* Final CTA */}
        <section className="mb-32 relative">
          <div className="absolute inset-0 bg-[#00A3FF]/5 blur-[120px] rounded-full"></div>
          <div className="glass-panel rounded-[5rem] p-20 text-center relative z-10 border border-white/5 overflow-hidden">
            <div className="max-w-3xl mx-auto">
              <div className="w-24 h-24 bg-[#00A3FF] rounded-[2rem] mx-auto mb-10 flex items-center justify-center shadow-[0_20px_60px_rgba(0,163,255,0.4)] rotate-12 group hover:rotate-0 transition-transform duration-500">
                <svg className="w-12 h-12 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.477 2 2 5.918 2 10.75c0 2.82 1.554 5.318 3.96 6.944l-.367 1.833a.75.75 0 001.06.848l2.257-1.128c.983.315 2.03.486 3.09.486 5.523 0 10-3.918 10-8.75S17.523 2 12 2z"/></svg>
              </div>
              <h2 className="text-6xl font-black text-white mb-8 tracking-tighter">Sdarchi Community</h2>
              <p className="text-slate-400 text-xl mb-12 font-medium leading-relaxed">Tham gia cộng đồng Sdarchi để kết nối cùng các chuyên gia hàng đầu và cập nhật thư viện vật liệu 3D mới nhất hàng tuần.</p>
              <button onClick={() => window.open(ZALO_LINK, '_blank')} className="bg-white text-black font-black py-7 px-16 rounded-[2.5rem] text-xl transition-all duration-300 shadow-[0_20px_60px_rgba(255,255,255,0.2)] hover:scale-105 flex items-center gap-4 mx-auto group">
                VÀO NHÓM ZALO TƯ VẤN
                <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#020617] border-t border-white/5 py-20 text-center relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4">
          <span className="text-3xl font-black text-white tracking-tighter">Sdarchi <span className="text-[#00A3FF]">AI</span></span>
          <div className="flex justify-center gap-10 mt-8 mb-12">
            {['Instagram', 'Dribbble', 'Behance', 'LinkedIn'].map(social => (
              <a key={social} href="#" className="text-slate-600 hover:text-white text-xs font-black uppercase tracking-widest transition-colors">{social}</a>
            ))}
          </div>
          <p className="text-slate-700 text-[10px] font-bold uppercase tracking-[0.5em]">&copy; {new Date().getFullYear()} Sdarchi AI. Powered by Advanced Gemini Vision.</p>
        </div>
      </footer>

      {isLoading && <LoadingOverlay message={loadingMessage} />}
    </div>
  );
};

export default App;
