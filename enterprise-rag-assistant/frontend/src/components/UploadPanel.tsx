
import { useRef, useState } from "react";
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { uploadDocument } from "../services/api";

export default function UploadPanel() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;

    setResult(null);
    setError("");

    const allowedTypes = [".pdf", ".docx", ".txt"];
    const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!allowedTypes.includes(extension)) {
      setError("Only PDF, DOCX and TXT files are supported.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be 10 MB or less.");
      return;
    }

    setLoading(true);

    try {
      const data = await uploadDocument(file);
      setResult(data);
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === "string"
          ? detail
          : detail
            ? JSON.stringify(detail)
            : err.message || "Document upload failed. Check your backend server."
      );
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
          <UploadCloud size={23} />
        </div>
        <div>
          <h3 className="font-semibold text-white">Upload Documents</h3>
          <p className="text-xs text-slate-500">
            Add documents to your AI knowledge base
          </p>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />

      <button
        type="button"
        disabled={loading}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`flex w-full flex-col items-center rounded-xl border border-dashed px-4 py-8 text-center transition ${
          dragging
            ? "border-indigo-400 bg-indigo-500/10"
            : "border-slate-600 bg-slate-800/30 hover:border-indigo-400"
        } disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {loading ? (
          <Loader2 size={30} className="mb-3 animate-spin text-indigo-400" />
        ) : (
          <UploadCloud size={30} className="mb-3 text-indigo-400" />
        )}

        <span className="text-sm font-semibold text-white">
          {loading ? "Processing document..." : "Choose or drop a file here"}
        </span>
        <span className="mt-2 text-xs text-slate-500">
          PDF, DOCX and TXT · Maximum 10 MB
        </span>
      </button>

      {loading && (
        <p className="mt-4 text-center text-xs text-indigo-300">
          Uploading and indexing your document. Please wait...
        </p>
      )}

      {result && (
        <div className="mt-4 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
          <div className="flex items-center gap-2 text-emerald-400">
            <CheckCircle2 size={18} />
            <span className="text-sm font-semibold">Upload successful</span>
          </div>
          <p className="mt-2 break-all text-sm text-slate-200">
            {result.filename || "Document uploaded"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Chunks created: {result.chunks_created ?? "See API response"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Status: {result.status || "Processed"}
          </p>
        </div>
      )}

      {error && (
        <div className="mt-4 flex gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} className="shrink-0" />
          <span className="break-all">{error}</span>
        </div>
      )}
    </div>
  );
}
