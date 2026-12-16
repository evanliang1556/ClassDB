import { useState, useRef } from 'react';
import { uploadMaterial } from '../api';
import Combobox from './ui/Combobox';

export default function UploadModal({ isOpen, onClose, onUploadSuccess, _filterOptions }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [docType, setDocType] = useState('study_guide');
  const [courseInput, setCourseInput] = useState('');
  const [professorInput, setProfessorInput] = useState('');
  const [termInput, setTermInput] = useState('');
  const [honesty, setHonesty] = useState(false);
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      const dropped = e.dataTransfer.files[0];
      if (dropped.type === 'application/pdf') {
        setFile(dropped);
        setMessage('');
        setStatus('idle');
      } else {
        setMessage('Only PDF files are accepted.');
        setStatus('error');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0]);
      setMessage('');
      setStatus('idle');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !title || !honesty) return;

    setStatus('uploading');
    setMessage('');

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', title);
    formData.append('doc_type', docType);
    formData.append('honesty_attestation', honesty.toString());
    
    // Resolve course input
    if (courseInput && courseInput.trim()) {
      formData.append('custom_course', courseInput.trim());
    }
    if (professorInput && professorInput.trim()) {
      formData.append('custom_professor', professorInput.trim());
    }
    if (termInput && termInput.trim()) {
      formData.append('custom_term', termInput.trim());
    }

    try {
      await uploadMaterial(formData);
      resetForm();
      onUploadSuccess?.();
      onClose();
    } catch (err) {
      setStatus('error');
      setMessage(err.message);
    }
  };

  const resetForm = () => {
    setFile(null);
    setTitle('');
    setDocType('study_guide');
    setCourseInput('');
    setProfessorInput('');
    setTermInput('');
    setHonesty(false);
    setStatus('idle');
    setMessage('');
  };

  const docTypes = [
    { value: 'study_guide', label: 'Study Guide' },
    { value: 'practice_exam', label: 'Past/Practice Exam' },
    { value: 'lecture_notes', label: 'Lecture Notes' },
    { value: 'cheat_sheet', label: 'Cheat Sheet' },
    { value: 'other', label: 'Other' },
  ];

  const docTypeOptions = docTypes.map(dt => ({
    value: dt.value,
    displayPrimary: dt.label
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-card border border-border rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/50">
          <h2 className="text-xl font-bold text-foreground tracking-tight">Upload Material</h2>
          <button onClick={onClose} className="rounded-full p-2 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-foreground mb-2">File</label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all duration-300
                ${dragActive ? 'border-primary bg-primary/10' : file ? 'border-green-500 bg-green-500/10' : 'border-border hover:border-primary/50 hover:bg-muted bg-card'}
              `}
            >
              <input ref={fileInputRef} type="file" accept=".pdf" onChange={handleFileSelect} className="hidden" />
              {file ? (
                <div className="flex items-center justify-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-foreground text-sm font-bold truncate" title={file.name}>{file.name}</p>
                    <p className="text-muted-foreground text-xs font-medium">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready to upload</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4 text-muted-foreground">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="text-foreground text-sm font-bold">Drop your PDF here or click to browse</p>
                  <p className="text-muted-foreground text-xs mt-1 font-medium">Max 10 MB • PDFs only</p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="title" className="text-xs font-bold uppercase tracking-widest text-foreground block mb-2">Title</label>
              <input id="title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., CS 211 Midterm Review Notes" required className="input-premium" />
            </div>
            <div>
              <Combobox 
                label="Document Type" 
                placeholder="Select type" 
                value={docType} 
                onChange={(v) => setDocType(v)} 
                options={docTypeOptions} 
                required={true}
                searchable={false}
              />
            </div>
            <div>
              <label htmlFor="courseInput" className="text-xs font-bold uppercase tracking-widest text-foreground block mb-2">Course</label>
              <input 
                id="courseInput"
                type="text" 
                value={courseInput}
                onChange={(e) => setCourseInput(e.target.value)}
                placeholder="e.g. CS 111" 
                required
                className="input-premium appearance-none" 
              />
            </div>
            <div>
              <label htmlFor="professorInput" className="text-xs font-bold uppercase tracking-widest text-foreground block mb-2">Professor</label>
              <input 
                id="professorInput"
                type="text" 
                value={professorInput}
                onChange={(e) => setProfessorInput(e.target.value)}
                placeholder="e.g. Smith" 
                className="input-premium appearance-none" 
              />
            </div>
            <div>
              <label htmlFor="termInput" className="text-xs font-bold uppercase tracking-widest text-foreground block mb-2">Term</label>
              <input 
                id="termInput"
                type="text" 
                value={termInput}
                onChange={(e) => setTermInput(e.target.value)}
                placeholder="e.g. Fall 2024" 
                className="input-premium appearance-none" 
              />
            </div>
          </div>

          <div className="flex items-start gap-4 p-5 rounded-2xl bg-yellow-500/10 border border-yellow-500/20">
            <input id="honesty" type="checkbox" checked={honesty} onChange={(e) => setHonesty(e.target.checked)} required className="mt-1 w-5 h-5 rounded border-yellow-500/30 bg-card text-yellow-500 focus:ring-yellow-500/50 cursor-pointer" />
            <label htmlFor="honesty" className="text-sm text-foreground/80 leading-relaxed cursor-pointer font-medium">
              I attest that this material is my original work and does <strong className="text-yellow-500">not</strong> contain restricted examination questions or copyrighted content.
            </label>
          </div>

          {status === 'error' && (
            <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
              <svg className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-destructive text-sm font-medium">{message}</p>
            </div>
          )}



          <button 
            type="submit" 
            disabled={!file || !title || !honesty || !courseInput || status === 'uploading'} 
            className="btn-premium w-full py-4 text-base"
          >
            {status === 'uploading' ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Uploading...
              </span>
            ) : 'Upload Material'}
          </button>
        </form>
      </div>
    </div>
  );
}
