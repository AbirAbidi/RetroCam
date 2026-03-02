import React from "react";

const Sidebar = ({
  filters,
  selectedFilter,
  setSelectedFilter,
  handleUpload,
  image,
  newText,
  setNewText,
  selectedFont,
  setSelectedFont,
  fonts,
  addText,
}) => {
  return (
    <aside className="w-72 h-screen sticky top-0 bg-white/80 backdrop-blur-xl border-r border-stone-200 p-6 flex flex-col shadow-xl">
      {/* Logo Section */}
      <div className="text-center mb-10">
        <div className="text-5xl mb-2">📷</div>
        <h1 className="text-3xl font-extrabold tracking-tight text-stone-800">
          RetroCam
        </h1>
        <p className="text-xs text-stone-500 mt-1">Vintage Photo Studio</p>
      </div>

      {/* Upload */}
      <label className="mb-8 cursor-pointer">
        <input
          type="file"
          accept="image/*"
          onChange={handleUpload}
          className="hidden"
        />
        <div className="bg-black text-white py-3 rounded-xl text-center font-medium hover:bg-stone-800 transition-all duration-200 shadow-md">
          Upload Image
        </div>
      </label>

      {/* Filters */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">
          Filters
        </h2>
        <div className="flex flex-col gap-2">
          {Object.keys(filters).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
                selectedFilter === filter
                  ? "bg-black text-white shadow-md"
                  : "bg-stone-100 hover:bg-stone-200 text-stone-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Text Editor */}
      {image && (
        <div className="mt-auto">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider mb-3">
            Add Text
          </h2>

          <input
            type="text"
            placeholder="Enter caption..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            className="w-full mb-3 px-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black transition"
          />

          <select
            value={selectedFont}
            onChange={(e) => setSelectedFont(e.target.value)}
            className="w-full mb-3 px-3 py-2 border border-stone-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-black transition"
          >
            {fonts.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <button
            onClick={addText}
            className="w-full bg-green-700 text-white py-2 rounded-xl hover:bg-green-600 transition-all duration-200 shadow-md"
          >
            Add Text
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
