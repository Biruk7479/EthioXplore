import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Comment = {
  id: string;
  user: string;
  text: string;
  likes: number;
  liked: boolean;
  replies: { id: string; user: string; text: string }[];
};

export type Post = {
  id: string;
  user: string;
  location: string;
  avatar: string;
  image: string;
  images?: string[];
  caption?: string;
  likes: number;
  liked: boolean;
  saved: boolean;
  comments: Comment[];
  rating?: number;
  createdAt?: number;
};

type CommunityContextType = {
  posts: Post[];
  following: string[];
  addPost: (post: Post) => void;
  toggleLike: (postId: string) => void;
  toggleSave: (postId: string) => void;
  updatePost: (postId: string, updated: Partial<Post>) => void;
  toggleFollow: (username: string) => void;
  isFollowing: (username: string) => boolean;
  savedPosts: Post[];
  likedPosts: Post[];
};

const CommunityContext = createContext<CommunityContextType | null>(null);

const initialPosts: Post[] = [
  {
    id: '1',
    user: 'joshua_j',
    location: 'Lalibela, Ethiopia',
    avatar: 'https://picsum.photos/id/64/100/100',
    image: 'https://picsum.photos/id/1015/600/500',
    caption: 'Amazing rock-hewn churches in Lalibela!',
    likes: 15,
    liked: false,
    saved: false,
    rating: 4.5,
    createdAt: Date.now() - 100000,
    comments: [
      {
        id: 'c1',
        user: 'sara_m',
        text: 'This place looks amazing!',
        likes: 3,
        liked: false,
        replies: [{ id: 'r1', user: 'joshua_j', text: 'Thank you! You should visit 😊' }],
      },
    ],
  },
  {
    id: '2',
    user: 'sara_m',
    location: 'Addis Ababa, Ethiopia',
    avatar: 'https://picsum.photos/id/65/100/100',
    image: 'https://picsum.photos/id/1016/600/500',
    caption: 'Beautiful sunset in Addis',
    likes: 22,
    liked: false,
    saved: false,
    rating: 4.8,
    createdAt: Date.now() - 50000,
    comments: [],
  },
  {
    id: '3',
    user: 'daniel_k',
    location: 'Axum, Ethiopia',
    avatar: 'https://picsum.photos/id/66/100/100',
    image: 'https://picsum.photos/id/1018/600/500',
    caption: 'Exploring the ancient stelae of Axum',
    likes: 9,
    liked: false,
    saved: false,
    rating: 4.2,
    createdAt: Date.now() - 20000,
    comments: [],
  },
];

export const CommunityProvider = ({ children }: { children: ReactNode }) => {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [following, setFollowing] = useState<string[]>(['joshua_j']);

  const addPost = (post: Post) => {
    setPosts((prev) => [post, ...prev]);
  };

  const toggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? {
              ...p,
              liked: !p.liked,
              likes: p.liked ? p.likes - 1 : p.likes + 1,
            }
          : p
      )
    );
  };

  const toggleSave = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, saved: !p.saved } : p
      )
    );
  };

  const updatePost = (postId: string, updated: Partial<Post>) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, ...updated } : p))
    );
  };

  const toggleFollow = (username: string) => {
    setFollowing((prev) =>
      prev.includes(username)
        ? prev.filter((u) => u !== username)
        : [...prev, username]
    );
  };

  const isFollowing = (username: string) => following.includes(username);

  const savedPosts = posts.filter((p) => p.saved);
  const likedPosts = posts.filter((p) => p.liked);

  return (
    <CommunityContext.Provider
      value={{
        posts,
        following,
        addPost,
        toggleLike,
        toggleSave,
        updatePost,
        toggleFollow,
        isFollowing,
        savedPosts,
        likedPosts,
      }}
    >
      {children}
    </CommunityContext.Provider>
  );
};

export const useCommunity = () => {
  const context = useContext(CommunityContext);
  if (!context) {
    throw new Error('useCommunity must be used within CommunityProvider');
  }
  return context;
};