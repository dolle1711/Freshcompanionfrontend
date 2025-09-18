import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import './App.css';

// Import shadcn components
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Badge } from './components/ui/badge';
import { RadioGroup, RadioGroupItem } from './components/ui/radio-group';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';
import { Avatar, AvatarFallback, AvatarImage } from './components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './components/ui/dialog';

// Icons
import { Heart, Users, Star, MessageCircle, Activity, Shield, ArrowRight, ArrowLeft, LogOut, CheckCircle, MapPin, Clock, User } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = React.createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [token]);
  
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
  };
  
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };
  
  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Professional Landing Page Component
const LandingPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    user_type: 'customer'
  });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin 
        ? { email: formData.email, password: formData.password }
        : formData;
      
      const response = await axios.post(`${API}${endpoint}`, payload);
      
      login(response.data.user, response.data.access_token);
      toast({
        title: isLogin ? "Welcome back!" : "Account created!",
        description: "Successfully authenticated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.response?.data?.detail || "Authentication failed",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8 fade-in">
          <div className="flex justify-center mb-6">
            <div className="bg-gradient-to-r from-slate-700 to-slate-900 rounded-full p-4 shadow-lg">
              <Heart className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-3">CompanionMatch</h1>
          <p className="text-slate-600 text-lg">Find your perfect companion for meaningful connections</p>
        </div>

        <Card className="card-hover bg-white/90 backdrop-blur-sm shadow-xl border-0">
          <CardHeader>
            <Tabs value={isLogin ? "login" : "register"} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login" onClick={() => setIsLogin(true)}>Sign In</TabsTrigger>
                <TabsTrigger value="register" onClick={() => setIsLogin(false)}>Join Now</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-slate-700 font-medium">Full Name</Label>
                  <Input
                    id="full_name"
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    className="border-slate-200 focus:border-slate-400"
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-700 font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="border-slate-200 focus:border-slate-400"
                  placeholder="Enter your email"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700 font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="border-slate-200 focus:border-slate-400"
                  placeholder="Enter your password"
                  required
                />
              </div>
              
              {!isLogin && (
                <div className="space-y-4">
                  <Label className="text-slate-700 font-medium">I want to...</Label>
                  <RadioGroup 
                    value={formData.user_type} 
                    onValueChange={(value) => setFormData({...formData, user_type: value})}
                    className="space-y-3"
                  >
                    <div className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50">
                      <RadioGroupItem value="customer" id="customer" />
                      <Label htmlFor="customer" className="font-medium">Find a companion</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50">
                      <RadioGroupItem value="companion" id="companion" />
                      <Label htmlFor="companion" className="font-medium">Become a companion</Label>
                    </div>
                  </RadioGroup>
                </div>
              )}
              
              <Button 
                type="submit" 
                className="w-full btn-primary text-white py-6 text-lg font-semibold" 
                disabled={loading}
              >
                {loading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="text-center mt-6 text-slate-500 text-sm">
          <p>By continuing, you agree to our Terms of Service and Privacy Policy</p>
        </div>
      </div>
    </div>
  );
};

// Sophisticated Onboarding Component (Based on your SliderDemo)
const OnboardingFlow = () => {
  const [primaryScene, setPrimaryScene] = useState(null);
  const [secondaryScene, setSecondaryScene] = useState(null);
  const [splitValue, setSplitValue] = useState(70);
  const [selectedTags, setSelectedTags] = useState({});
  const [showSecondary, setShowSecondary] = useState(false);
  const [finalResult, setFinalResult] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const scenes = {
    movies: { name: 'Movie night', subtitle: '(Comedy, Indie, Anime, Classics)', tags: ['Indie', 'Anime', 'Comedy', 'Classics', 'Thriller'] },
    music: { name: 'Music session', subtitle: '(Live, Indie, Rap, Lo-fi)', tags: ['Indie', 'Lo-fi', 'Rap', 'Live', 'Old-school'] },
    games: { name: 'Game night', subtitle: '(Co-op, Competitive, Story)', tags: ['Co-op', 'Competitive', 'Story', 'Casual'] },
    books: { name: 'Books / Podcasts', subtitle: '(Fiction, Non-fiction, Growth)', tags: ['Fiction', 'Non-fiction', 'Growth', 'Lifestyle'] },
    street: { name: 'Street-food / Coffee', subtitle: '(Food stalls, Casual)', tags: ['Food stalls', 'Coffee', 'Casual', 'Local eats'] },
    explore: { name: 'Explore local spots', subtitle: '(Markets, Hidden gems)', tags: ['Hidden gems', 'Markets', 'Short trips', 'Photo walks'] }
  };

  const handleSceneSelect = (sceneId) => {
    if (!primaryScene) {
      setPrimaryScene(sceneId);
    } else if (sceneId !== primaryScene && !secondaryScene) {
      setSecondaryScene(sceneId);
      setShowSecondary(true);
    }
  };

  const handleTagToggle = (sceneId, tag) => {
    setSelectedTags(prev => {
      const sceneTags = prev[sceneId] || [];
      if (sceneTags.includes(tag)) {
        return { ...prev, [sceneId]: sceneTags.filter(t => t !== tag) };
      } else if (sceneTags.length < 2) {
        return { ...prev, [sceneId]: [...sceneTags, tag] };
      }
      return prev;
    });
  };

  const generateResult = () => {
    if (!primaryScene) return;
    
    const pTags = selectedTags[primaryScene] || [];
    const pScene = scenes[primaryScene].name.toLowerCase();
    
    if (secondaryScene) {
      const sTags = selectedTags[secondaryScene] || [];
      const sScene = scenes[secondaryScene].name.toLowerCase();
      const result = `I'm mostly into ${pTags.length ? pTags.join(' & ') + ' ' : ''}${pScene} (${splitValue}%), and sometimes ${sTags.length ? sTags.join(' & ') + ' ' : ''}${sScene} (${100-splitValue}%). Expect easy, real conversations.`;
      setFinalResult(result);
    } else {
      const result = `I'm into ${pTags.length ? pTags.join(' & ') + ' ' : ''}${pScene}. Expect easy, real conversations and relaxed company.`;
      setFinalResult(result);
    }
  };

  const handleSubmit = async () => {
    if (!finalResult) {
      generateResult();
      return;
    }
    
    setLoading(true);
    
    try {
      const profileData = {
        companion_id: user.id,
        vibe_description: finalResult,
        session_vibe: finalResult,
        activities: [
          ...(selectedTags[primaryScene] || []),
          ...(selectedTags[secondaryScene] || [])
        ],
        primary_scene: primaryScene,
        secondary_scene: secondaryScene,
        split_percentage: splitValue,
        personality_tags: Object.values(selectedTags).flat()
      };
      
      await axios.post(`${API}/onboarding/submit`, profileData);
      
      toast({
        title: "🎉 Profile Created Successfully!",
        description: "Your companion profile has been generated. Welcome to CompanionMatch!",
      });
      
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPrimaryScene(null);
    setSecondaryScene(null);
    setShowSecondary(false);
    setSelectedTags({});
    setFinalResult('');
    setSplitValue(70);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="w-full max-w-4xl mx-auto bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 fade-in">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            How would you spend a free evening?
          </h1>
          <p className="text-slate-300 mb-4">
            Pick a primary scene (required). Optionally add a second scene and adjust the split. Add up to 2 micro-tags per scene.
          </p>
          <div className="flex justify-between items-center">
            <div className="text-slate-400 text-sm">
              {!primaryScene ? 'Primary scene' : secondaryScene ? 'Both scenes selected' : 'Primary selected'}
            </div>
            {primaryScene && !secondaryScene && (
              <button 
                onClick={() => setShowSecondary(true)}
                className="px-4 py-2 bg-white/10 text-slate-300 rounded-lg text-sm hover:bg-white/20 transition-colors"
              >
                + Add 2nd scene
              </button>
            )}
          </div>
        </div>

        {/* Scene Selection Grid */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {Object.entries(scenes).map(([id, scene]) => (
            <div
              key={id}
              onClick={() => handleSceneSelect(id)}
              className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                primaryScene === id 
                  ? 'bg-blue-500/20 border-blue-400 transform -translate-y-1 shadow-lg shadow-blue-500/20' 
                  : secondaryScene === id
                  ? 'bg-green-500/20 border-green-400 transform -translate-y-1 shadow-lg shadow-green-500/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <h3 className="text-white font-semibold mb-1">{scene.name}</h3>
              <p className="text-slate-400 text-sm mb-3">{scene.subtitle}</p>
              
              {/* Tags for selected scenes */}
              {(primaryScene === id || secondaryScene === id) && (
                <div className="flex flex-wrap gap-2">
                  {scene.tags.map(tag => (
                    <button
                      key={tag}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTagToggle(id, tag);
                      }}
                      className={`px-3 py-1 rounded-full text-xs transition-all ${
                        selectedTags[id]?.includes(tag)
                          ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold'
                          : 'bg-white/10 text-slate-300 hover:bg-white/20'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Split Slider */}
        {showSecondary && secondaryScene && (
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-slate-300 text-sm min-w-[100px]">Split time</div>
              <div className="flex-1 relative">
                <div className="relative h-12 bg-white/5 rounded-xl overflow-hidden border border-white/10">
                  <div 
                    className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-blue-400 transition-all duration-300 ease-out flex items-center justify-center"
                    style={{ width: `${splitValue}%` }}
                  >
                    <span className="text-white font-semibold text-sm">
                      {scenes[primaryScene].name} {splitValue}%
                    </span>
                  </div>
                  <div 
                    className="absolute top-0 right-0 h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-300 ease-out flex items-center justify-center"
                    style={{ width: `${100 - splitValue}%` }}
                  >
                    <span className="text-white font-semibold text-sm">
                      {scenes[secondaryScene].name} {100 - splitValue}%
                    </span>
                  </div>
                  <div 
                    className="absolute top-1 bottom-1 w-1 bg-white/80 rounded-full transition-all duration-200 ease-out shadow-lg"
                    style={{ 
                      left: `${splitValue}%`, 
                      transform: 'translateX(-50%)',
                      boxShadow: '0 0 10px rgba(255,255,255,0.3)'
                    }}
                  />
                </div>
                <input
                  type="range"
                  min="10"
                  max="90"
                  step="5"
                  value={splitValue}
                  onChange={(e) => setSplitValue(parseInt(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Live Preview and Generate */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h3 className="text-white font-semibold mb-4">Live Preview</h3>
            <div className="bg-white/5 rounded-xl p-4 border border-white/10 min-h-[100px] flex items-center">
              <p className="text-slate-300">
                {!primaryScene 
                  ? "You'll appear as: — choose a scene to see preview."
                  : !secondaryScene
                  ? `You'll appear as: into ${scenes[primaryScene].name.toLowerCase()}${selectedTags[primaryScene]?.length ? ' (' + selectedTags[primaryScene].join(' & ') + ')' : ''}`
                  : `You'll appear as: Mostly ${scenes[primaryScene].name.toLowerCase()}${selectedTags[primaryScene]?.length ? ' (' + selectedTags[primaryScene].join(' & ') + ')' : ''} (about ${splitValue}%) and sometimes ${scenes[secondaryScene].name.toLowerCase()}${selectedTags[secondaryScene]?.length ? ' (' + selectedTags[secondaryScene].join(' & ') + ')' : ''} (${100-splitValue}%).`
                }
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Final Result</h3>
            <button
              onClick={generateResult}
              disabled={!primaryScene}
              className="w-full mb-4 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-blue-600 hover:to-purple-600 transition-all"
            >
              Generate final line
            </button>
            {finalResult && (
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-4">
                <p className="text-green-400 font-medium">{finalResult}</p>
              </div>
            )}
            
            <div className="flex gap-3">
              <Button
                onClick={handleSubmit}
                disabled={!finalResult || loading}
                className="flex-1 btn-primary text-white py-6 text-lg font-semibold"
              >
                {loading ? "Creating Profile..." : "Complete Profile"}
                <CheckCircle className="h-5 w-5 ml-2" />
              </Button>
              <Button
                onClick={reset}
                variant="outline"
                className="px-6 py-6 bg-white/10 text-slate-300 border-white/20 hover:bg-white/20"
              >
                Reset
              </Button>
            </div>
          </div>
        </div>

        <div className="text-center mt-8 text-slate-400 text-sm">
          <p>This creates your unique companion personality that customers will see.</p>
        </div>
      </div>
    </div>
  );
};

// Professional Companion Feed (Based on your CompanionFeed)
const CompanionFeed = () => {
  const [companions, setCompanions] = useState([]);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myRequests, setMyRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('discover');
  const { user, logout } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanions();
    fetchMyRequests();
  }, []);

  const fetchCompanions = async () => {
    try {
      const response = await axios.get(`${API}/companions/profiles`);
      
      // Transform backend data to match professional format
      const transformedCompanions = response.data.map((profile, index) => ({
        id: profile.companion_id,
        nickname: `Companion ${index + 1}`,
        distance: (Math.random() * 5 + 0.5).toFixed(1),
        agenda: profile.vibe_description || "Available for meaningful connection",
        tags: profile.personality_tags?.slice(0, 3) || ["chat", "chill"],
        rate: Math.floor(Math.random() * 200 + 250),
        bio: profile.one_line_summary || "Great companion for authentic conversations",
        avatar: `https://images.unsplash.com/photo-${1440 + Math.floor(Math.random() * 100)}?w=150&h=150&fit=crop&crop=face`,
        city: "Mumbai",
        verified: true,
        available: true,
        rating: (4.5 + Math.random() * 0.5).toFixed(1),
        profile: profile
      }));
      
      setCompanions(transformedCompanions);
    } catch (error) {
      console.error('Error fetching companions:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRequests = async () => {
    try {
      const response = await axios.get(`${API}/bookings/all`);
      setMyRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };

  const handleBooking = async (companion, duration) => {
    try {
      await axios.post(`${API}/bookings/request`, {
        customer_id: user.id,
        companion_id: companion.id,
        mood_context: {
          energy_preference: 7,
          communication_preference: 8,
          activity_preference: 6
        },
        message: `Hi! I'd love to book a ${duration} minute session with you.`,
        duration: duration
      });
      
      toast({
        title: "Request Sent!",
        description: `Your ${duration} minute booking request has been sent to ${companion.nickname}.`,
      });
      
      fetchMyRequests();
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send booking request",
        variant: "destructive",
      });
    }
  };

  const getTagColor = (tag) => {
    const colors = {
      rant: "bg-orange-100 text-orange-800",
      silent: "bg-slate-100 text-slate-800", 
      movie: "bg-purple-100 text-purple-800",
      coffee: "bg-amber-100 text-amber-800",
      startup: "bg-blue-100 text-blue-800",
      chat: "bg-green-100 text-green-800",
      walk: "bg-emerald-100 text-emerald-800",
      evening: "bg-indigo-100 text-indigo-800",
      chill: "bg-cyan-100 text-cyan-800"
    };
    return colors[tag.toLowerCase()] || "bg-gray-100 text-gray-800";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="h-8 bg-slate-200 rounded w-64 mx-auto mb-4 shimmer"></div>
            <div className="h-4 bg-slate-200 rounded w-48 mx-auto shimmer"></div>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="shimmer h-80"></Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">CompanionMatch</h1>
              <p className="text-slate-600 text-sm">Find meaningful connections</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <MapPin className="w-4 h-4" />
                <span>Mumbai</span>
              </div>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="discover">Discover Companions</TabsTrigger>
            <TabsTrigger value="requests">My Requests ({myRequests.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="discover">
            {/* Hero Section */}
            <div className="text-center mb-8 fade-in">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">
                Find your perfect companion
              </h2>
              <p className="text-slate-600 max-w-2xl mx-auto">
                Book a walk, coffee, movie or just sit with someone. One tap. Real company. No pressure.
              </p>
            </div>

            {/* Companions Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {companions.map((companion, index) => (
                <Card 
                  key={companion.id} 
                  className={`card-hover bg-white/90 backdrop-blur-sm border-0 shadow-lg fade-in`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-14 h-14 ring-2 ring-white shadow-md">
                        <AvatarImage src={companion.avatar} alt={companion.nickname} />
                        <AvatarFallback className="bg-gradient-to-br from-slate-400 to-slate-600 text-white font-semibold">
                          {companion.nickname.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-slate-900 truncate">
                            {companion.nickname}
                          </h3>
                          {companion.verified && (
                            <Badge variant="secondary" className="text-xs bg-emerald-100 text-emerald-700">
                              ✓ Verified
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{companion.distance} km</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span>{companion.rating}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Bio */}
                    <p className="text-sm text-slate-600 italic">"{companion.bio}"</p>
                    
                    {/* Today's Vibe */}
                    <div className="bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-1 mb-2">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span className="text-xs font-medium text-slate-700">Today's vibe</span>
                      </div>
                      <p className="text-sm text-slate-800">{companion.agenda}</p>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {companion.tags.map((tag) => (
                        <Badge 
                          key={tag} 
                          variant="secondary" 
                          className={`text-xs px-2 py-1 ${getTagColor(tag)}`}
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Rate & Status */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="text-sm">
                        <span className="font-semibold text-slate-900">₹{companion.rate}/hr</span>
                      </div>
                      {companion.available && (
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          Available now
                        </Badge>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 pt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1 text-slate-700 border-slate-200 hover:bg-slate-50"
                        onClick={() => handleBooking(companion, 30)}
                        disabled={myRequests.some(req => req.companion_id === companion.id && req.status === 'pending')}
                      >
                        {myRequests.some(req => req.companion_id === companion.id && req.status === 'pending') ? 'Requested' : 'Book 30m'}
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 btn-primary text-white"
                        onClick={() => handleBooking(companion, 60)}
                        disabled={myRequests.some(req => req.companion_id === companion.id && req.status === 'pending')}
                      >
                        {myRequests.some(req => req.companion_id === companion.id && req.status === 'pending') ? 'Requested' : 'Book 1h'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Empty State */}
            {companions.length === 0 && !loading && (
              <div className="text-center py-12">
                <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No companions available</h3>
                <p className="text-slate-600">Try checking back later for new companions.</p>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="requests">
            <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>My Booking Requests</CardTitle>
                <CardDescription>Track your sent booking requests and their status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {myRequests.map((request) => (
                    <Card key={request.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold">Request to {request.companion_name}</h3>
                            <p className="text-sm text-slate-600 mt-1">
                              {request.message || "Hi! I'd love to connect with you."}
                            </p>
                            <div className="text-xs text-slate-500 mt-2">
                              Sent: {new Date(request.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          <Badge 
                            variant={
                              request.status === 'accepted' ? 'default' : 
                              request.status === 'declined' ? 'destructive' : 
                              'secondary'
                            }
                          >
                            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {myRequests.length === 0 && (
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-slate-900 mb-2">No requests sent yet</h3>
                      <p className="text-slate-500">Go to the discover tab to find and request companions.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Professional Companion Dashboard
const CompanionDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  useEffect(() => {
    fetchBookings();
    fetchAllBookings();
  }, []);
  
  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API}/bookings/pending`);
      setBookings(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch bookings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const fetchAllBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings/all`);
      setAllBookings(response.data);
    } catch (error) {
      console.error('Error fetching all bookings:', error);
    }
  };

  const respondToBooking = async (bookingId, response) => {
    try {
      await axios.put(`${API}/bookings/${bookingId}/respond?response=${response}`);
      toast({
        title: "Success!",
        description: `Booking ${response} successfully.`,
      });
      fetchBookings();
      fetchAllBookings();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to respond to booking",
        variant: "destructive",
      });
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <nav className="bg-white/80 backdrop-blur-md border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-rose-500 mr-3" />
              <h1 className="text-xl font-bold">Companion Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">Welcome, {user?.full_name}</span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>
      
      <div className="max-w-4xl mx-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="pending">Pending Requests ({bookings.length})</TabsTrigger>
            <TabsTrigger value="all">All Requests ({allBookings.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="pending">
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Card key={booking.id} className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Request from Customer</h3>
                        <p className="text-slate-600 mb-2">
                          {booking.message || "A customer would like to book a session with you."}
                        </p>
                        <div className="text-sm text-slate-500">
                          Customer Preferences: Energy {booking.mood_context?.energy_preference || 5}/10, 
                          Communication {booking.mood_context?.communication_preference || 5}/10, 
                          Activity {booking.mood_context?.activity_preference || 5}/10
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => respondToBooking(booking.id, 'accepted')}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Accept Request
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => respondToBooking(booking.id, 'declined')}
                      >
                        Decline
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {bookings.length === 0 && !loading && (
                <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-lg">
                  <CardContent className="text-center py-12">
                    <MessageCircle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No pending requests</h3>
                    <p className="text-slate-500">New booking requests will appear here.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="all">
            <div className="space-y-4">
              {allBookings.map((booking) => (
                <Card key={booking.id} className={`border-l-4 bg-white/90 backdrop-blur-sm border-0 shadow-lg ${
                  booking.status === 'accepted' ? 'border-l-green-500' :
                  booking.status === 'declined' ? 'border-l-red-500' :
                  'border-l-yellow-500'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">
                          Request from {booking.customer_name || 'Customer'}
                        </h3>
                        <p className="text-slate-600 mb-2">
                          {booking.message || "A customer would like to book a session with you."}
                        </p>
                        <div className="text-sm text-slate-500 mb-2">
                          Received: {new Date(booking.created_at).toLocaleDateString()}
                        </div>
                        {booking.status === 'accepted' && (
                          <div className="text-sm text-green-600 font-medium">
                            ✅ Session matched! You can now connect with {booking.customer_name || 'the customer'}
                          </div>
                        )}
                      </div>
                      <Badge 
                        variant={
                          booking.status === 'accepted' ? 'default' : 
                          booking.status === 'declined' ? 'destructive' : 
                          'secondary'
                        }
                      >
                        {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {allBookings.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-slate-900 mb-2">No requests yet</h3>
                  <p className="text-slate-500">Booking requests will appear here once customers start requesting sessions.</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, requiredUserType }) => {
  const { user, token } = useAuth();
  
  if (!token) {
    return <Navigate to="/" replace />;
  }
  
  if (requiredUserType && user?.user_type !== requiredUserType) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Main App Component
function App() {
  const { user, token } = useAuth();
  const [needsOnboarding, setNeedsOnboarding] = useState(null);
  
  useEffect(() => {
    if (user?.user_type === 'companion') {
      checkOnboardingStatus();
    } else {
      setNeedsOnboarding(false);
    }
  }, [user]);
  
  const checkOnboardingStatus = async () => {
    try {
      const response = await axios.get(`${API}/onboarding/status`);
      setNeedsOnboarding(!response.data.completed);
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      setNeedsOnboarding(true);
    }
  };
  
  // Show loading while checking onboarding status
  if (token && user?.user_type === 'companion' && needsOnboarding === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Checking your profile...</p>
        </div>
      </div>
    );
  }
  
  // Show onboarding for companions who haven't completed it
  if (token && user?.user_type === 'companion' && needsOnboarding === true) {
    return <OnboardingFlow />;
  }
  
  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={
            token ? <Navigate to="/dashboard" replace /> : <LandingPage />
          } />
          
          {/* Protected Routes */}
          <Route path="/onboarding" element={
            <ProtectedRoute requiredUserType="companion">
              <OnboardingFlow />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              {user?.user_type === 'customer' ? <CompanionFeed /> : <CompanionDashboard />}
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
      <Toaster />
    </div>
  );
}

// App Wrapper with Auth Provider
export default function AppWrapper() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}