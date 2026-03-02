import React, { useState, useRef } from "react";
import Draggable from "react-draggable";

const filters = {
  normal: "none",
  vintage: "sepia(0.6) contrast(1.1) brightness(0.9)",
  faded: "contrast(0.9) brightness(1.1) saturate(0.8)",
  warm: "sepia(0.3) saturate(1.4)",
  bw: "grayscale(1)",
  film: "contrast(1.2) saturate(1.3) brightness(0.95)",
};

// Map CSS filter strings to canvas filter (canvas supports the same filter syntax)
const fonts = ["Arial", "Georgia", "Courier New", "Times New Roman", "Verdana"];

export default function Home() {
  const [image, setImage] = useState(null);
  const [imgElement, setImgElement] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("normal");
  const [texts, setTexts] = useState([]);
  const [newText, setNewText] = useState("");
  const [selectedFont, setSelectedFont] = useState(fonts[0]);
  const [saving, setSaving] = useState(false);
  const imageContainerRef = useRef();
  const imgRef = useRef();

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
    if (!imgElement) return;
    setSaving(true);

    try {
      const PADDING = 16;
      const BOTTOM_STRIP = 96;
      const imgW = imgElement.naturalWidth;
      const imgH = imgElement.naturalHeight;

      // Canvas size matches the visual layout
      const canvas = document.createElement("canvas");
      canvas.width = imgW + PADDING * 2;
      canvas.height = imgH + PADDING * 2 + BOTTOM_STRIP;

      const ctx = canvas.getContext("2d");

      // White background — the entire canvas
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw image with filter
      ctx.filter = filters[selectedFilter];
      ctx.drawImage(imgElement, PADDING, PADDING, imgW, imgH);
      ctx.filter = "none";

      // Draw each text item
      // We need to map from the DOM positions to canvas positions
      const containerEl = imageContainerRef.current;
      if (containerEl && texts.length > 0) {
        const containerRect = containerEl.getBoundingClientRect();
        const scaleX = imgW / containerRect.width;
        const scaleY = imgH / containerRect.height;

        texts.forEach((t) => {
          const el = document.getElementById(`text-${t.id}`);
          if (!el) return;

          const elRect = el.getBoundingClientRect();

          // Center of the text element relative to the image container
          const relX = elRect.left - containerRect.left + elRect.width / 2;
          const relY = elRect.top - containerRect.top + elRect.height / 2;

          // Map to canvas coords
          // The bottom strip is below the image, so we offset by imgH for that zone
          const canvasX = relX * scaleX + PADDING;
          // For Y: the image occupies 0..imgH in the container, strip is below
          // We calculate based on the full card height ratio
          const fullCardH = containerRect.height;
          const fullCanvasH = canvas.height;
          const canvasY = (relY / fullCardH) * fullCanvasH;

          ctx.save();
          ctx.translate(canvasX, canvasY);
          ctx.rotate((t.rotation * Math.PI) / 180);
          ctx.font = `18px ${t.font}`;
          ctx.fillStyle = "#000000";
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
    setTexts([
      ...texts,
      { id: Date.now(), text: newText, font: selectedFont, rotation: 0 },
    ]);
    setNewText("");
  };

  const updateText = (id, updates) => {
    setTexts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
  };

  const deleteText = (id) => {
    setTexts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#f5f1ea" }}>
      {/* LEFT SIDEBAR */}
      <div className="w-64 bg-white shadow-lg p-6 flex flex-col">
        <h2 className="text-4xl font-bold tracking-tight text-center">📷</h2>
        <h2 className="text-4xl font-bold tracking-tight mb-8 text-center">
          RetroCam
        </h2>

        <label className="mb-6 cursor-pointer">
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
          />
          <div className="bg-blue-900 text-white px-4 py-2 rounded-lg text-center hover:bg-blue-800 transition">
            Upload
          </div>
        </label>

        <div className="flex flex-col gap-3 mb-4">
          {Object.keys(filters).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-lg text-sm transition ${
                selectedFilter === filter
                  ? "bg-black text-white"
                  : "bg-stone-100 hover:bg-stone-200"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {image && (
          <div className="mt-4">
            <input
              type="text"
              placeholder="Enter text..."
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              className="w-full mb-2 px-3 py-1 border rounded"
            />
            <select
              value={selectedFont}
              onChange={(e) => setSelectedFont(e.target.value)}
              className="w-full mb-2 px-3 py-1 border rounded"
            >
              {fonts.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
            <button
              onClick={addText}
              className="w-full bg-green-700 text-white px-4 py-2 rounded hover:bg-green-600 transition"
            >
              Add Text
            </button>
          </div>
        )}
      </div>

      {/* RIGHT CONTENT */}
      <div className="flex-1 flex items-center justify-center">
        {image ? (
          <div className="relative inline-block group shadow-2xl rounded-md">
            {/* Visual card — not captured, just for display */}
            <div
              className="relative p-4 pb-24 rounded-md"
              style={{ backgroundColor: "#ffffff" }}
            >
              {/* Image with filter */}
              <div ref={imageContainerRef} className="relative">
                <img
                  ref={imgRef}
                  src={image}
                  alt="preview"
                  className="max-w-md rounded-sm block"
                  style={{ filter: filters[selectedFilter] }}
                />
              </div>

              {/* Bottom white strip */}
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  width: "100%",
                  height: "96px",
                  overflow: "hidden",
                }}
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
                        id={`text-${t.id}`}
                        ref={nodeRef}
                        style={{
                          position: "absolute",
                          left: "50%",
                          top: "50%",
                          transform: "translate(-50%, -50%)",
                          cursor: "move",
                          display: "inline-block",
                          userSelect: "none",
                        }}
                        onDoubleClick={() => {
                          const newValue = prompt("Edit text:", t.text);
                          if (newValue !== null)
                            updateText(t.id, { text: newValue });
                        }}
                      >
                        <span
                          style={{
                            fontFamily: t.font,
                            display: "inline-block",
                            transform: `rotate(${t.rotation}deg)`,
                            fontSize: "1.1rem",
                            color: "#000",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {t.text}
                        </span>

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
                          <button
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteText(t.id);
                            }}
                            className="text-xs bg-red-400 text-white px-1 rounded hover:bg-red-600"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    </Draggable>
                  );
                })}
              </div>
            </div>

            {/* Save button — completely outside any capture logic */}
            <button
              onClick={handleDownload}
              disabled={saving}
              className="absolute top-4 right-4 text-white text-xs tracking-wide font-semibold px-5 py-2 rounded-2xl shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-105 disabled:opacity-60"
              style={{
                background:
                  "linear-gradient(to bottom right, rgba(0,0,0,0.8), rgba(0,0,0,0.6))",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        ) : (
          <p className="text-gray-500">Upload an image to start</p>
        )}
      </div>
    </div>
  );
}
