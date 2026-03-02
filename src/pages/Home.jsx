import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import Draggable from "react-draggable";

const filters = {
  normal: "none",
  vintage: "sepia(0.6) contrast(1.1) brightness(0.9)",
  faded: "contrast(0.9) brightness(1.1) saturate(0.8)",
  warm: "sepia(0.3) saturate(1.4)",
  bw: "grayscale(1)",
  film: "contrast(1.2) saturate(1.3) brightness(0.95)",
};

const fonts = ["Arial", "Georgia", "Courier New", "Times New Roman", "Verdana"];

export default function Home() {
  const [image, setImage] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState("normal");
  const [texts, setTexts] = useState([]);
  const [newText, setNewText] = useState("");
  const [selectedFont, setSelectedFont] = useState(fonts[0]);
  const imageRef = useRef();

  function DraggableText({ textObj, updateText }) {
    const nodeRef = useRef(null);
  }

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) setImage(URL.createObjectURL(file));
  };

  const handleDownload = async () => {
    if (!imageRef.current) return;
    const canvas = await html2canvas(imageRef.current, {
      backgroundColor: null,
      scale: 2,
    });
    const dataURL = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "retrocam.png";
    link.click();
  };

  const addText = () => {
    if (!newText.trim()) return;
    setTexts([
      ...texts,
      {
        id: Date.now(),
        text: newText,
        font: selectedFont,
        x: 0,
        y: 0,
        rotation: 0,
      },
    ]);
    setNewText("");
  };

  const updateText = (id, updates) => {
    setTexts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    );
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
              className={`px-4 py-2 rounded-lg text-sm transition
                ${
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
      <div className="flex-1 flex items-center justify-center relative">
        {image ? (
          <div className="relative inline-block group">
            <div
              ref={imageRef}
              className="relative p-4 pb-24 shadow-2xl rounded-md"
              style={{ backgroundColor: "#ffffff" }}
            >
              <img
                src={image}
                alt="preview"
                className="max-w-md rounded-sm"
                style={{ filter: filters[selectedFilter] }}
              />

              {/* Draggable, editable texts */}
              <div className="absolute bottom-0 left-0 w-full h-24 flex justify-center items-end overflow-hidden">
                {texts.map((t) => {
                  const nodeRef = React.createRef(); // each text needs its own ref

                  return (
                    <Draggable
                      key={t.id}
                      nodeRef={nodeRef}
                      bounds="parent"
                      defaultPosition={{ x: t.x, y: t.y }} // use defaultPosition to allow free drag
                      onStop={(e, data) =>
                        updateText(t.id, { x: data.x, y: data.y })
                      }
                    >
                      <div
                        ref={nodeRef}
                        style={{
                          fontFamily: t.font,
                          transform: `rotate(${t.rotation}deg)`,
                          cursor: "move",
                          display: "inline-block",
                        }}
                        onDoubleClick={() => {
                          const newValue = prompt("Edit text:", t.text);
                          if (newValue !== null)
                            updateText(t.id, { text: newValue });
                        }}
                      >
                        <p className="text-black text-lg text-center">
                          {t.text}
                        </p>

                        {/* Rotation buttons */}
                        <div className="flex justify-center mt-1 gap-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // prevent drag interference
                              updateText(t.id, { rotation: t.rotation - 5 });
                            }}
                            className="text-xs bg-gray-300 px-1 rounded"
                          >
                            ↺
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateText(t.id, { rotation: t.rotation + 5 });
                            }}
                            className="text-xs bg-gray-300 px-1 rounded"
                          >
                            ↻
                          </button>
                        </div>
                      </div>
                    </Draggable>
                  );
                })}
              </div>

              {/* Download Button */}
              <button
                onClick={handleDownload}
                className="
                  absolute top-4 right-4
                  text-white text-xs tracking-wide font-semibold
                  px-5 py-2
                  rounded-2xl
                  shadow-lg
                  opacity-0 group-hover:opacity-100
                  transition-all duration-300
                  hover:scale-105
                "
                style={{
                  background:
                    "linear-gradient(to bottom right, rgba(0,0,0,0.8), rgba(0,0,0,0.6))",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">Upload an image to start</p>
        )}
      </div>
    </div>
  );
}
