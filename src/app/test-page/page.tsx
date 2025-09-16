export default function TestPage() {
  return (
    <div className="min-h-screen bg-red-500 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-white mb-8">CSS Test Page</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Card 1</h2>
            <p className="text-gray-600">This should have white background with shadow</p>
            <button className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">
              Button
            </button>
          </div>
          <div className="bg-green-100 p-6 rounded-lg border-2 border-green-300">
            <h2 className="text-xl font-semibold text-green-800 mb-4">Card 2</h2>
            <p className="text-green-700">This should have green background</p>
          </div>
          <div className="bg-yellow-200 p-6 rounded-lg">
            <h2 className="text-xl font-semibold text-yellow-800 mb-4">Card 3</h2>
            <p className="text-yellow-700">This should have yellow background</p>
          </div>
        </div>
        <div className="mt-8 flex space-x-4">
          <div className="w-16 h-16 bg-purple-500 rounded-full"></div>
          <div className="w-16 h-16 bg-pink-500 rounded-full"></div>
          <div className="w-16 h-16 bg-indigo-500 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
