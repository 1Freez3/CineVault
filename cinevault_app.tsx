import React, { useState, useEffect } from 'react';
import { Search, Plus, Filter, BarChart3, Star, Calendar, Clock, Trash2, Edit, Moon, Sun, Download, Upload } from 'lucide-react';

// Types
interface Movie {
  id: string;
  title: string;
  year: number;
  genre: string;
  rating: number;
  myRating?: number;
  notes?: string;
  watchedDate?: string;
  poster?: string;
}

// Sample data
const sampleMovies: Movie[] = [
  {
    id: '1',
    title: 'Blade Runner 2049',
    year: 2017,
    genre: 'Sci-Fi',
    rating: 8.0,
    myRating: 9,
    notes: 'Wizualnie oszałamiający sequel. Denis Villeneuve w najlepszej formie.',
    watchedDate: '2024-03-15'
  },
  {
    id: '2',
    title: 'Dune',
    year: 2021,
    genre: 'Sci-Fi',
    rating: 8.1,
    myRating: 8,
    notes: 'Epicka adaptacja Herbert\'a. Czekam na drugą część!',
    watchedDate: '2024-02-20'
  },
  {
    id: '3',
    title: 'The Grand Budapest Hotel',
    year: 2014,
    genre: 'Comedy',
    rating: 8.1,
    myRating: 10,
    notes: 'Wes Anderson w pełnej krasie. Perfekcyjny film.',
    watchedDate: '2024-01-10'
  }
];

export default function CineVault() {
  const [movies, setMovies] = useState<Movie[]>(sampleMovies);
  const [searchTerm, setSearchTerm] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    year: new Date().getFullYear(),
    genre: '',
    rating: 0,
    myRating: 0,
    notes: '',
    watchedDate: ''
  });

  // Load movies from localStorage on mount
  useEffect(() => {
    const savedMovies = localStorage.getItem('cinevault-movies');
    if (savedMovies) {
      setMovies(JSON.parse(savedMovies));
    }
    
    const savedDarkMode = localStorage.getItem('cinevault-darkmode');
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // Save to localStorage whenever movies change
  useEffect(() => {
    localStorage.setItem('cinevault-movies', JSON.stringify(movies));
  }, [movies]);

  // Save dark mode preference
  useEffect(() => {
    localStorage.setItem('cinevault-darkmode', JSON.stringify(darkMode));
  }, [darkMode]);

  const filteredMovies = movies
    .filter(movie => 
      movie.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (genreFilter === '' || movie.genre === genreFilter)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'year': return b.year - a.year;
        case 'rating': return (b.myRating || 0) - (a.myRating || 0);
        case 'watchedDate': return new Date(b.watchedDate || '').getTime() - new Date(a.watchedDate || '').getTime();
        default: return a.title.localeCompare(b.title);
      }
    });

  const genres = [...new Set(movies.map(m => m.genre))];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingMovie) {
      setMovies(movies.map(m => m.id === editingMovie.id ? 
        { ...editingMovie, ...formData, id: editingMovie.id } : m
      ));
      setEditingMovie(null);
    } else {
      const newMovie: Movie = {
        ...formData,
        id: Date.now().toString()
      };
      setMovies([...movies, newMovie]);
    }
    
    setFormData({
      title: '',
      year: new Date().getFullYear(),
      genre: '',
      rating: 0,
      myRating: 0,
      notes: '',
      watchedDate: ''
    });
    setShowAddForm(false);
  };

  const deleteMovie = (id: string) => {
    setMovies(movies.filter(m => m.id !== id));
  };

  const startEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      year: movie.year,
      genre: movie.genre,
      rating: movie.rating,
      myRating: movie.myRating || 0,
      notes: movie.notes || '',
      watchedDate: movie.watchedDate || ''
    });
    setShowAddForm(true);
  };

  const exportData = () => {
    const dataStr = JSON.stringify(movies, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cinevault-backup.json';
    link.click();
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedMovies = JSON.parse(event.target?.result as string);
        setMovies(importedMovies);
        alert('Dane zostały pomyślnie zaimportowane!');
      } catch (error) {
        alert('Błąd podczas importu danych!');
      }
    };
    reader.readAsText(file);
  };

  const Stats = () => {
    const totalMovies = movies.length;
    const avgRating = movies.length > 0 
      ? movies.reduce((sum, m) => sum + (m.myRating || 0), 0) / movies.filter(m => m.myRating).length 
      : 0;
    const genreStats = genres.map(genre => ({
      genre,
      count: movies.filter(m => m.genre === genre).length
    }));
    const favoriteGenre = genreStats.reduce((max, current) => 
      current.count > max.count ? current : max, { genre: '', count: 0 }
    );

    return (
      <div className={`${darkMode ? 'bg-gray-900' : 'bg-white'} rounded-2xl p-8 shadow-xl`}>
        <h3 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          📊 Statystyki Kolekcji
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-blue-50'} rounded-xl p-4 text-center`}>
            <div className={`text-3xl font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              {totalMovies}
            </div>
            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Filmów w kolekcji
            </div>
          </div>
          
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-green-50'} rounded-xl p-4 text-center`}>
            <div className={`text-3xl font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
              {avgRating.toFixed(1)}
            </div>
            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Średnia ocena
            </div>
          </div>
          
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-purple-50'} rounded-xl p-4 text-center`}>
            <div className={`text-3xl font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
              {favoriteGenre.genre}
            </div>
            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Ulubiony gatunek
            </div>
          </div>
          
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-orange-50'} rounded-xl p-4 text-center`}>
            <div className={`text-3xl font-bold ${darkMode ? 'text-orange-400' : 'text-orange-600'}`}>
              {genres.length}
            </div>
            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Gatunków
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-gray-50'} rounded-xl p-6`}>
          <h4 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Rozkład gatunków
          </h4>
          {genreStats.map(({ genre, count }) => (
            <div key={genre} className="mb-3">
              <div className="flex justify-between mb-1">
                <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {genre}
                </span>
                <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {count}
                </span>
              </div>
              <div className={`w-full ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded-full h-2`}>
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(count / totalMovies) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? 'bg-gray-900 text-white' : 'bg-gradient-to-br from-blue-50 to-purple-50'
    }`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-4xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              🎬 CineVault
            </h1>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Twoja osobista kolekcja filmów
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-3 rounded-full transition-all duration-300 ${
                darkMode 
                  ? 'bg-gray-800 hover:bg-gray-700 text-yellow-400' 
                  : 'bg-white hover:bg-gray-50 text-gray-600'
              } shadow-lg hover:shadow-xl`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            <button
              onClick={() => setShowStats(!showStats)}
              className={`p-3 rounded-full transition-all duration-300 ${
                showStats
                  ? 'bg-blue-500 text-white' 
                  : darkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' 
                    : 'bg-white hover:bg-gray-50 text-gray-600'
              } shadow-lg hover:shadow-xl`}
            >
              <BarChart3 size={20} />
            </button>
          </div>
        </div>

        {showStats ? (
          <Stats />
        ) : (
          <>
            {/* Controls */}
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl mb-8`}>
              <div className="flex flex-wrap items-center gap-4 mb-4">
                <div className="relative flex-1 min-w-64">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-400' : 'text-gray-400'}`} size={20} />
                  <input
                    type="text"
                    placeholder="Wyszukaj film..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={`w-full pl-10 pr-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                </div>
                
                <select
                  value={genreFilter}
                  onChange={(e) => setGenreFilter(e.target.value)}
                  className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <option value="">Wszystkie gatunki</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </select>
                
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                    darkMode 
                      ? 'bg-gray-700 border-gray-600 text-white' 
                      : 'bg-gray-50 border-gray-200'
                  }`}
                >
                  <option value="title">Sortuj: Tytuł</option>
                  <option value="year">Sortuj: Rok</option>
                  <option value="rating">Sortuj: Moja ocena</option>
                  <option value="watchedDate">Sortuj: Data obejrzenia</option>
                </select>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                >
                  <Plus size={18} />
                  Dodaj film
                </button>
                
                <button
                  onClick={exportData}
                  className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-300 ${
                    darkMode 
                      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  <Download size={18} />
                  Eksport
                </button>
                
                <label className={`flex items-center gap-2 px-4 py-3 rounded-xl cursor-pointer transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                }`}>
                  <Upload size={18} />
                  Import
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Add/Edit Form */}
            {showAddForm && (
              <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl mb-8`}>
                <h3 className={`text-xl font-semibold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  {editingMovie ? 'Edytuj film' : 'Dodaj nowy film'}
                </h3>
                
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Tytuł filmu"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    required
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <input
                    type="number"
                    placeholder="Rok"
                    value={formData.year}
                    onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                    required
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <input
                    type="text"
                    placeholder="Gatunek"
                    value={formData.genre}
                    onChange={(e) => setFormData({...formData, genre: e.target.value})}
                    required
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Ocena IMDb"
                    value={formData.rating}
                    onChange={(e) => setFormData({...formData, rating: parseFloat(e.target.value)})}
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <input
                    type="number"
                    min="1"
                    max="10"
                    placeholder="Moja ocena (1-10)"
                    value={formData.myRating}
                    onChange={(e) => setFormData({...formData, myRating: parseInt(e.target.value)})}
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <input
                    type="date"
                    value={formData.watchedDate}
                    onChange={(e) => setFormData({...formData, watchedDate: e.target.value})}
                    className={`px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all ${
                      darkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  />
                  
                  <div className="md:col-span-2">
                    <textarea
                      placeholder="Notatki i komentarze"
                      value={formData.notes}
                      onChange={(e) => setFormData({...formData, notes: e.target.value})}
                      rows={3}
                      className={`w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-blue-500 transition-all resize-none ${
                        darkMode 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    />
                  </div>
                  
                  <div className="md:col-span-2 flex gap-4">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      {editingMovie ? 'Zapisz zmiany' : 'Dodaj film'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddForm(false);
                        setEditingMovie(null);
                        setFormData({
                          title: '',
                          year: new Date().getFullYear(),
                          genre: '',
                          rating: 0,
                          myRating: 0,
                          notes: '',
                          watchedDate: ''
                        });
                      }}
                      className={`px-6 py-3 rounded-xl transition-all duration-300 ${
                        darkMode 
                          ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' 
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                      }`}
                    >
                      Anuluj
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Movies Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMovies.map(movie => (
                <div
                  key={movie.id}
                  className={`${darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className={`text-lg font-semibold mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {movie.title}
                      </h3>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        {movie.year} • {movie.genre}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => startEdit(movie)}
                        className={`p-2 rounded-lg transition-all duration-300 ${
                          darkMode 
                            ? 'hover:bg-gray-700 text-gray-400 hover:text-gray-300' 
                            : 'hover:bg-gray-100 text-gray-500 hover:text-gray-700'
                        }`}
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => deleteMovie(movie.id)}
                        className="p-2 rounded-lg hover:bg-red-100 text-red-500 hover:text-red-700 transition-all duration-300"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-3">
                    <div className="flex items-center gap-1">
                      <Star className="text-yellow-500" size={16} />
                      <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        IMDb: {movie.rating}
                      </span>
                    </div>
                    
                    {movie.myRating && (
                      <div className="flex items-center gap-1">
                        <div className="flex">
                          {[...Array(10)].map((_, i) => (
                            <Star
                              key={i}
                              size={12}
                              className={`${
                                i < movie.myRating! 
                                  ? 'text-blue-500 fill-current' 
                                  : darkMode ? 'text-gray-600' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          ({movie.myRating}/10)
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {movie.watchedDate && (
                    <div className="flex items-center gap-1 mb-3">
                      <Calendar size={14} className={darkMode ? 'text-gray-400' : 'text-gray-500'} />
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Obejrzane: {new Date(movie.watchedDate).toLocaleDateString('pl-PL')}
                      </span>
                    </div>
                  )}
                  
                  {movie.notes && (
                    <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'} bg-opacity-50 rounded-lg p-3 ${
                      darkMode ? 'bg-gray-700' : 'bg-gray-50'
                    }`}>
                      <p className="italic">"{movie.notes}"</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {filteredMovies.length === 0 && (
              <div className={`text-center py-12 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                <div className="text-6xl mb-4">🎬</div>
                <h3 className="text-xl font-semibold mb-2">Brak filmów</h3>
                <p>Dodaj swój pierwszy film do kolekcji!</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}