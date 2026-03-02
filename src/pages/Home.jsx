import React, { useState, useRef } from "react";
import Draggable from "react-draggable";
import Sidebar from "../component/Sidebar";

const filters = {
  normal: "none",
  vintage: "sepia(0.6) contrast(1.1) brightness(0.9)",
  faded: "contrast(0.9) brightness(1.1) saturate(0.8)",
  warm: "sepia(0.3) saturate(1.4)",
  bw: "grayscale(1)",
  film: "contrast(1.2) saturate(1.3) brightness(0.95)",
};

const fonts = ["Arial", "Georgia", "Courier New", "Times New Roman", "Verdana"];
const COLORS = [
  "#000000",
  "#ffffff",
  "#ef4444",
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#a855f7",
  "#ec4899",
];

export default function Home() {
  const [image, setImage] = useState(null);
  const [imgElement, setImgElement] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("normal");
  const [texts, setTexts] = useState([]);
  const [newText, setNewText] = useState("");
  const [selectedFont, setSelectedFont] = useState(fonts[0]);
  const [selectedId, setSelectedId] = useState(null);
  const [saving, setSaving] = useState(false);

  const cardRef = useRef();
  const stripRef = useRef();

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImage(url);
    const img = new Image();
    img.onload = () => setImgElement(img);
    img.src = url;
  };

  const handleDownload = () => {
    if (!imgElement || !cardRef.current || !stripRef.current) return;
    setSaving(true);

    try {
      const SCALE = 2;
      const PADDING = 16;
      const BOTTOM_STRIP_H = 96;

      const imgW = imgElement.naturalWidth;
      const imgH = imgElement.naturalHeight;

      const canvasW = imgW + PADDING * 2;
      const canvasH = imgH + PADDING * 2 + BOTTOM_STRIP_H;

      const canvas = document.createElement("canvas");
      canvas.width = canvasW * SCALE;
      canvas.height = canvasH * SCALE;

      const ctx = canvas.getContext("2d");
      ctx.scale(SCALE, SCALE);

      // White background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvasW, canvasH);

      // Draw image with filter
      ctx.filter = filters[selectedFilter];
      ctx.drawImage(imgElement, PADDING, PADDING, imgW, imgH);
      ctx.filter = "none";

      // Draw texts
      if (texts.length > 0) {
        const stripRect = stripRef.current.getBoundingClientRect();
        const stripCanvasTop = PADDING + imgH;
        const stripCanvasW = imgW;
        const stripCanvasH = BOTTOM_STRIP_H;

        // DOM image display size vs natural size ratio
        const imgEl = cardRef.current.querySelector("img");
        const imgDisplayW = imgEl
          ? imgEl.getBoundingClientRect().width
          : stripRect.width;
        const domToNaturalScale = imgW / imgDisplayW;

        texts.forEach((t) => {
          const el = document.getElementById(`text-span-${t.id}`);
          if (!el) return;

          const elRect = el.getBoundingClientRect();
          const relX = elRect.left + elRect.width / 2 - stripRect.left;
          const relY = elRect.top + elRect.height / 2 - stripRect.top;

          const cx = PADDING + (relX / stripRect.width) * stripCanvasW;
          const cy = stripCanvasTop + (relY / stripRect.height) * stripCanvasH;

          // Scale font size from DOM pixels to canvas pixels
          const canvasFontSize = t.fontSize * domToNaturalScale;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((t.rotation * Math.PI) / 180);
          ctx.font = `${canvasFontSize}px "${t.font}"`;
          ctx.fillStyle = t.color;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(t.text, 0, 0);
          ctx.restore();
        });
      }

      const dataURL = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.href = dataURL;
      link.download = "retrocam.png";
      link.click();
    } catch (err) {
      console.error("Save failed:", err);
      alert("Save failed: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const addText = () => {
    if (!newText.trim()) return;
    const id = Date.now();
    setTexts([
      ...texts,
      {
        id,
        text: newText,
        font: selectedFont,
        fontSize: 18,
        color: "#000000",
        rotation: 0,
      },
    ]);
    setSelectedId(id);
    setNewText("");
  };

  const updateText = (id, updates) => {
    setTexts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
  };

  const deleteText = (id) => {
    setTexts((prev) => prev.filter((t) => t.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const selected = texts.find((t) => t.id === selectedId);

  return (
    <div className="min-h-screen flex bg-[#f5f1ea]">
      <Sidebar
        filters={filters}
        selectedFilter={selectedFilter}
        setSelectedFilter={setSelectedFilter}
        handleUpload={handleUpload}
      />

      <div className="flex-1 flex items-center justify-center p-8">
        {image ? (
          <div className="relative inline-block group">
            <div
              ref={cardRef}
              className="shadow-2xl rounded-md overflow-hidden bg-white p-4 pb-24 relative"
            >
              <img
                src={image}
                alt="preview"
                className="max-w-md block rounded-sm"
                style={{ filter: filters[selectedFilter] }}
              />

              <div
                ref={stripRef}
                className="absolute bottom-0 left-0 w-full h-24 overflow-hidden"
              >
                {texts.map((t) => {
                  const nodeRef = React.createRef();
                  return (
                    <Draggable
                      key={t.id}
                      nodeRef={nodeRef}
                      bounds="parent"
                      defaultPosition={{ x: 0, y: 0 }}
                    >
                      <div
                        ref={nodeRef}
                        onClick={() => setSelectedId(t.id)}
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "50%",
                          transform: "translate(-50%, -50%)",
                          cursor: "move",
                          userSelect: "none",
                          display: "inline-block",
                          outline:
                            selectedId === t.id
                              ? "1.5px dashed #3b82f6"
                              : "none",
                          outlineOffset: "3px",
                          borderRadius: "2px",
                        }}
                      >
                        <span
                          id={`text-span-${t.id}`}
                          style={{
                            fontFamily: t.font,
                            fontSize: `${t.fontSize}px`,
                            color: t.color,
                            whiteSpace: "nowrap",
                            display: "inline-block",
                            transform: `rotate(${t.rotation}deg)`,
                          }}
                        >
                          {t.text}
                        </span>

                        {/* Rotation controls */}
                        <div className="flex justify-center mt-1 gap-1">
                          <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateText(t.id, { rotation: t.rotation - 5 });
                            }}
                            className="text-xs bg-gray-300 px-1 rounded hover:bg-gray-400"
                          >
                            ↺
                          </button>
                          <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateText(t.id, { rotation: t.rotation + 5 });
                            }}
                            className="text-xs bg-gray-300 px-1 rounded hover:bg-gray-400"
                          >
                            ↻
                          </button>
                        </div>
                      </div>
                    </Draggable>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleDownload}
              disabled={saving}
              className="absolute top-4 right-4 text-white text-xs font-semibold px-5 py-2 rounded-2xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105 disabled:opacity-60"
              style={{
                background:
                  "linear-gradient(to bottom right, rgba(0,0,0,0.8), rgba(0,0,0,0.6))",
              }}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        ) : (
          <p className="text-gray-600 text-lg text-center max-w-md leading-relaxed">
            Hi, this is Abir. I just wanted to feel, even for a second, like I
            had a vintage camera in my hands. That’s it.
            <br />
            Upload a photo and enjoy the moment.
          </p>
        )}
      </div>

      {/* RIGHT TEXT PANEL */}
      {image && (
        <div className="w-80 h-screen sticky top-0 bg-white border-l border-stone-200 shadow-xl p-6 flex flex-col overflow-y-auto">
          <h2 className="text-xl font-bold mb-6">Text Editor</h2>

          {/* Add new text */}
          <input
            type="text"
            placeholder="Enter caption..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addText()}
            className="w-full mb-3 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />
          <select
            value={selectedFont}
            onChange={(e) => setSelectedFont(e.target.value)}
            className="w-full mb-3 px-3 py-2 border rounded-lg focus:outline-none"
          >
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <button
            onClick={addText}
            className="w-full bg-black text-white py-2 rounded-lg hover:bg-stone-800 transition mb-6"
          >
            Add Text
          </button>

          {/* Edit selected text */}
          {selected && (
            <div className="border rounded-xl p-4 mb-6 bg-stone-50">
              <p className="text-xs font-semibold text-stone-400 uppercase mb-3">
                Editing: "{selected.text}"
              </p>

              {/* Edit text content */}
              <label className="text-xs text-stone-500 mb-1 block">Text</label>
              <input
                type="text"
                value={selected.text}
                onChange={(e) =>
                  updateText(selected.id, { text: e.target.value })
                }
                className="w-full mb-3 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-black text-sm"
              />

              {/* Font */}
              <label className="text-xs text-stone-500 mb-1 block">Font</label>
              <select
                value={selected.font}
                onChange={(e) =>
                  updateText(selected.id, { font: e.target.value })
                }
                className="w-full mb-3 px-3 py-2 border rounded-lg focus:outline-none text-sm"
              >
                {fonts.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>

              {/* Font size */}
              <label className="text-xs text-stone-500 mb-1 block">
                Size: {selected.fontSize}px
              </label>
              <input
                type="range"
                min={10}
                max={80}
                value={selected.fontSize}
                onChange={(e) =>
                  updateText(selected.id, { fontSize: Number(e.target.value) })
                }
                className="w-full mb-3 accent-black"
              />

              {/* Color */}
              <label className="text-xs text-stone-500 mb-2 block">Color</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => updateText(selected.id, { color: c })}
                    style={{
                      backgroundColor: c,
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border:
                        selected.color === c
                          ? "3px solid #3b82f6"
                          : "2px solid #d1d5db",
                    }}
                  />
                ))}
                {/* Custom color picker */}
                <label
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    overflow: "hidden",
                    cursor: "pointer",
                    border: "2px solid #d1d5db",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                  }}
                >
                  🎨
                  <input
                    type="color"
                    value={selected.color}
                    onChange={(e) =>
                      updateText(selected.id, { color: e.target.value })
                    }
                    style={{
                      opacity: 0,
                      position: "absolute",
                      width: 0,
                      height: 0,
                    }}
                  />
                </label>
              </div>

              <button
                onClick={() => deleteText(selected.id)}
                className="w-full bg-red-50 text-red-500 border border-red-200 py-1.5 rounded-lg hover:bg-red-100 transition text-sm"
              >
                Delete Text
              </button>
            </div>
          )}

          {/* Text list */}
          <div className="border-t pt-4">
            <h3 className="text-xs font-semibold text-stone-400 uppercase mb-3">
              All Texts
            </h3>
            {texts.length === 0 ? (
              <p className="text-sm text-gray-400">No text added yet</p>
            ) : (
              <div className="flex flex-col gap-2">
                {texts.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedId(t.id)}
                    className={`flex justify-between items-center px-3 py-2 rounded-lg text-sm cursor-pointer transition ${
                      selectedId === t.id
                        ? "bg-blue-50 border border-blue-200"
                        : "bg-stone-100 hover:bg-stone-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        style={{
                          backgroundColor: t.color,
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          border: "1px solid #ccc",
                          flexShrink: 0,
                        }}
                      />
                      <span className="truncate">{t.text}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteText(t.id);
                      }}
                      className="text-red-400 hover:text-red-600 text-xs ml-2 flex-shrink-0"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
