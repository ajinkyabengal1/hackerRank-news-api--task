import React, { useEffect, useCallback } from "react";

const Storypage = () => {
  const [repos, setRepos] = React.useState([]);
  const [stories, setStories] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);
  const [page, setPage] = React.useState(0);
  const observer = React.useRef(null);
  const storiesPerPage = 12;

  const lastStoryElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && stories.length < repos.length) {
          setPage((prevPage) => prevPage + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, stories, repos]
  );

  useEffect(() => {
    const fetchRepos = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          "https://hacker-news.firebaseio.com/v0/topstories.json"
        );
        const data = await res.json();
        setRepos(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRepos();
  }, []);

  useEffect(() => {
    const fetchStories = async () => {
      if (repos.length === 0) return;

      setLoading(true);
      const start = page * storiesPerPage;
      const end = start + storiesPerPage;
      const storyBatch = repos.slice(start, end);

      try {
        const fetchedStories = await Promise.all(
          storyBatch.map(async (id) => {
            const res = await fetch(
              `https://hacker-news.firebaseio.com/v0/item/${id}.json`
            );
            return res.json();
          })
        );

        setStories((prev) => [...prev, ...fetchedStories]);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, [page, repos]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">
          Hacker News Top Stories
        </h1>

        {error && (
          <p className="text-center text-red-500 mb-4">Error: {error}</p>
        )}

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {stories.map((story, index) => {
            const isLastStory = index === stories.length - 1;

            return (
              <div
                key={story.id}
                ref={isLastStory ? lastStoryElementRef : null}
                className="bg-white p-5 rounded-2xl shadow-md hover:shadow-xl transition duration-300 border border-gray-200 flex flex-col justify-between"
              >
                <div>
                  <h2 className="text-lg font-semibold mb-2 text-gray-800 line-clamp-2">
                    {story.title || "Untitled Story"}
                  </h2>
                  <p className="text-sm text-gray-500 mb-2">
                    {story.by || "Unknown"}{" "}
                    <span className="ml-2">{story.score || 0}</span>
                  </p>
                </div>

                {story.url ? (
                  <a
                    href={story.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-block text-gray-800 border-2  text-sm px-3 py-2 rounded-md text-center"
                  >
                    Read Article
                  </a>
                ) : (
                  <span className="mt-4 inline-block text-gray-400 text-sm italic">
                    No link available
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {loading && (
          <p className="text-center mt-6 text-gray-500 font-medium">
            Loading more stories...
          </p>
        )}
      </div>
    </div>
  );
};

export default Storypage;
