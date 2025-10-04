import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, Star, Code, Loader2 } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import RepoGrid from '../components/RepoGrid';
import { getPopularRepos, getTrendingRepos, searchWithFilters } from '../services/github';
import { useAuth } from '../contexts/AuthContext';

const LandingPage = () => {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [popularRepos, setPopularRepos] = useState([]);
  const [trendingRepos, setTrendingRepos] = useState([]);
  const [recommendedRepos, setRecommendedRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRepositories();
  }, [userData?.techStack]);

  const loadRepositories = async () => {
    setLoading(true);
    try {
      const [popular, trending] = await Promise.all([
        getPopularRepos(6),
        getTrendingRepos(6),
      ]);

      setPopularRepos(popular);
      setTrendingRepos(trending);

      if (userData?.techStack?.length > 0) {
        const query = userData.techStack.join(' OR ');
        const recommended = await searchWithFilters(query, { minStars: 1000 });
        setRecommendedRepos(recommended.slice(0, 6));
      }
    } catch (error) {
      console.error('Error loading repositories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-white">
      {/* Hero Section */}
      <section className="bg-[#0d1117] py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
              Find <span className="text-teal-200">Beginner-Friendly</span> Open Source Projects
            </h1>
            <p className="text-lg md:text-xl mb-8 text-gray-400">
              Go beyond simple name searches. Discover actively maintained OSS projects with good first issues, filtered by language, activity, and your tech stack.
            </p>

            <SearchBar
              onSearch={handleSearch}
              placeholder="Search for technologies, languages, or project types..."
              className="mb-6"
            />

            <p className="text-sm text-gray-500">
              Try searching for: React, Machine Learning, Python, Web Development
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="animate-spin text-teal-200 mx-auto mb-4" size={48} />
              <p className="text-gray-400">Loading repositories from GitHub...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Recommended Based on Tech Stack */}
            {recommendedRepos.length > 0 && (
              <section className="mb-16">
                <div className="flex items-center gap-3 mb-6">
                  <Code className="text-teal-200" size={28} />
                  <h2 className="text-3xl font-bold">Recommended For You</h2>
                </div>
                <p className="text-gray-400 mb-6">
                  Based on your tech stack: {userData?.techStack?.join(', ')}
                </p>
                <RepoGrid
                  repos={recommendedRepos}
                  savedRepos={userData?.savedRepos || []}
                />
              </section>
            )}

            {/* Most Popular Projects */}
            <section className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <Star className="text-yellow-400" size={28} />
                <h2 className="text-3xl font-bold">Most Popular Projects</h2>
              </div>
              <p className="text-gray-400 mb-6">
                Top starred repositories on GitHub
              </p>
              <RepoGrid
                repos={popularRepos}
                savedRepos={userData?.savedRepos || []}
              />
            </section>

            {/* Trending Projects */}
            <section className="mb-16">
              <div className="flex items-center gap-3 mb-6">
                <TrendingUp className="text-green-400" size={28} />
                <h2 className="text-3xl font-bold">Trending Recently</h2>
              </div>
              <p className="text-gray-400 mb-6">
                Newly popular repositories gaining stars
              </p>
              <RepoGrid
                repos={trendingRepos}
                savedRepos={userData?.savedRepos || []}
              />
            </section>
          </>
        )}

        {/* Call to Action */}
        <section className="bg-[#161b22] border border-teal-200 rounded-2xl p-12 text-center shadow-lg shadow-teal-200/20">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Start Contributing?
          </h2>
          <p className="text-xl mb-8 text-gray-300">
            Create an account to save your favorite projects and get personalized recommendations
          </p>
          <button
            onClick={() => navigate('/search')}
            className="bg-transparent border border-teal-200 text-teal-200 hover:bg-teal-400 hover:text-black font-semibold py-3 px-8 rounded-lg transition-colors text-lg"
          >
            Explore All Projects
          </button>
        </section>
      </div>
    </div>
  );
};

export default LandingPage;
