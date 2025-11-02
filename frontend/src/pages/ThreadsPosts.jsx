import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Send,
  MoreHorizontal,
  Image,
  Smile,
} from "lucide-react";

export default function ThreadsFeed() {
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: {
        name: "Алексей Петров",
        username: "alexpetr",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
      },
      content:
        "Только что запустили новый проект! Очень рад поделиться результатами работы команды 🚀",
      timestamp: "2ч",
      likes: 124,
      replies: 8,
      reposts: 3,
      liked: false,
    },
    {
      id: 2,
      author: {
        name: "Мария Смирнова",
        username: "maria_s",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maria",
      },
      content:
        "Кто-нибудь знает хорошие курсы по React? Хочу углубить свои знания",
      timestamp: "5ч",
      likes: 45,
      replies: 23,
      reposts: 1,
      liked: true,
    },
    {
      id: 3,
      author: {
        name: "Дмитрий Козлов",
        username: "dmitry_dev",
        avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Dmitry",
      },
      content: "Утренний кофе и код - лучшее начало дня ☕️💻",
      timestamp: "8ч",
      likes: 89,
      replies: 12,
      reposts: 5,
      liked: false,
    },
  ]);

  const [newPost, setNewPost] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const currentUser = {
    name: "Вы",
    username: "your_username",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=You",
  };

  function handleCreatePost() {
    if (newPost.trim()) {
      const post = {
        id: Date.now(),
        author: currentUser,
        content: newPost,
        timestamp: "только что",
        likes: 0,
        replies: 0,
        reposts: 0,
        liked: false,
      };
      setPosts([post, ...posts]);
      setNewPost("");
      setIsCreating(false);
    }
  }

  function handleLike(postId) {
    setPosts(
      posts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            liked: !post.liked,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
          };
        }
        return post;
      })
    );
  }

  return (
    <div className="min-h-screen bg-white pb-20 md:pb-0">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center">
            <svg
              className="w-6 h-6 text-white"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Главная</h1>
          <button className="w-10 h-10 flex items-center justify-center">
            <MoreHorizontal className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </header>

      <div className="max-w-2xl mx-auto">
        {/* Create Post Section */}
        <div className="border-b border-gray-200 p-4">
          <div className="flex gap-3">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-10 h-10 rounded-full flex-shrink-0"
            />
            <div className="flex-1">
              <div className="mb-3">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  onFocus={() => setIsCreating(true)}
                  placeholder="Что нового?"
                  className="w-full text-gray-900 placeholder-gray-400 resize-none focus:outline-none text-base"
                  rows={isCreating ? 4 : 1}
                />
              </div>

              {isCreating && (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <Image className="w-5 h-5 text-gray-500" />
                    </button>
                    <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                      <Smile className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-400">
                      {newPost.length}/500
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setIsCreating(false);
                          setNewPost("");
                        }}
                        className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        Отмена
                      </button>
                      <button
                        onClick={handleCreatePost}
                        disabled={!newPost.trim()}
                        className="px-4 py-2 text-sm font-semibold bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        Опубликовать
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Posts Feed */}
        <div>
          {posts.map((post) => (
            <article
              key={post.id}
              className="border-b border-gray-200 p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex gap-3">
                <img
                  src={post.author.avatar}
                  alt={post.author.name}
                  className="w-10 h-10 rounded-full flex-shrink-0"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 text-sm">
                        {post.author.name}
                      </span>
                      <span className="text-gray-500 text-sm">
                        @{post.author.username}
                      </span>
                      <span className="text-gray-400 text-sm">
                        · {post.timestamp}
                      </span>
                    </div>
                    <button className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                      <MoreHorizontal className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>

                  <p className="text-gray-900 text-base mb-3 whitespace-pre-wrap">
                    {post.content}
                  </p>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-2 group"
                    >
                      <div className="p-2 group-hover:bg-red-50 rounded-full transition-colors">
                        <Heart
                          className={`w-5 h-5 transition-colors ${
                            post.liked
                              ? "fill-red-500 text-red-500"
                              : "text-gray-500 group-hover:text-red-500"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-sm ${
                          post.liked ? "text-red-500" : "text-gray-500"
                        }`}
                      >
                        {post.likes > 0 ? post.likes : ""}
                      </span>
                    </button>

                    <button className="flex items-center gap-2 group">
                      <div className="p-2 group-hover:bg-blue-50 rounded-full transition-colors">
                        <MessageCircle className="w-5 h-5 text-gray-500 group-hover:text-blue-500 transition-colors" />
                      </div>
                      <span className="text-sm text-gray-500">
                        {post.replies > 0 ? post.replies : ""}
                      </span>
                    </button>

                    <button className="flex items-center gap-2 group">
                      <div className="p-2 group-hover:bg-green-50 rounded-full transition-colors">
                        <Repeat2 className="w-5 h-5 text-gray-500 group-hover:text-green-500 transition-colors" />
                      </div>
                      <span className="text-sm text-gray-500">
                        {post.reposts > 0 ? post.reposts : ""}
                      </span>
                    </button>

                    <button className="flex items-center gap-2 group ml-auto">
                      <div className="p-2 group-hover:bg-gray-100 rounded-full transition-colors">
                        <Send className="w-5 h-5 text-gray-500 transition-colors" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 md:hidden">
        <div className="flex justify-around py-2">
          <button className="p-3 text-black">
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
            </svg>
          </button>
          <button className="p-3 text-gray-400">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
          <button className="p-3 text-gray-400">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
          </button>
          <button className="p-3 text-gray-400">
            <Heart className="w-6 h-6" />
          </button>
          <button className="p-3 text-gray-400">
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </button>
        </div>
      </nav>
    </div>
  );
}
