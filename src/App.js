import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Textarea } from './components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './components/ui/select';
import { Slider } from './components/ui/slider';
import { Checkbox } from './components/ui/checkbox';
import { Progress } from './components/ui/progress';

// Icons
import { Heart, Users, Star, MessageCircle, Activity, Shield, ArrowRight, ArrowLeft, LogOut, CheckCircle, MapPin, Clock, User, Calendar, Send, Sparkles, Zap, Coffee, BookOpen, TreePine, Dumbbell, Palette, Music } from 'lucide-react';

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

// Enhanced micro tag icons mapping
const getMicroTagIcon = (tag) => {
  const iconMap = {
    coffee: Coffee,
    creative: Palette,
    books: BookOpen,
    nature: TreePine,
    fitness: Dumbbell,
    music: Music,
    default: Sparkles
  };
  return iconMap[tag] || iconMap.default;
};

// Landing Page Component
const LandingPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'customer'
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
      
      // Set token first for subsequent API calls
      login(response.data.user, response.data.access_token);
      
      // For companions, check onboarded status
      if (response.data.user.role === 'companion' && !response.data.user.onboarded) {
        // User needs onboarding - the dashboard will handle this
        toast({
          title: isLogin ? "Welcome back!" : "Account created!",
          description: "Complete your profile to get started.",
        });
      } else {
        toast({
          title: isLogin ? "Welcome back!" : "Account created!",
          description: "Successfully authenticated.",
        });
      }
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
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 flex items-center justify-center p-4"
    >
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full p-3">
              <Heart className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CompanionMatch</h1>
          <p className="text-gray-600">Find meaningful connections with verified companions</p>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-xl backdrop-blur-sm bg-white/90 border-0">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-lg" />
          <CardHeader>
            <Tabs value={isLogin ? "login" : "register"} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login" onClick={() => setIsLogin(true)}>Login</TabsTrigger>
                <TabsTrigger value="register" onClick={() => setIsLogin(false)}>Sign Up</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input
                    id="full_name"
                    type="text"
                    value={formData.full_name}
                    onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                    required
                  />
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required
                />
              </div>
              
              {!isLogin && (
                <div className="space-y-3">
                  <Label>I want to...</Label>
                  <RadioGroup 
                    value={formData.role} 
                    onValueChange={(value) => setFormData({...formData, role: value})}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="customer" id="customer" />
                      <Label htmlFor="customer">Find a companion</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="companion" id="companion" />
                      <Label htmlFor="companion">Become a companion</Label>
                    </div>
                  </RadioGroup>
                </div>
              )}
              
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
              </Button>
            </form>
          </CardContent>
        </Card>
          </motion.div>
      </div>
    </motion.div>
  );
};

// Comprehensive 20-Question Onboarding
const OnboardingWizard = ({ onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const questionsPerPage = 4;
  const totalPages = Math.ceil(questions.length / questionsPerPage);
  const currentQuestions = questions.slice(currentPage * questionsPerPage, (currentPage + 1) * questionsPerPage);
  
  useEffect(() => {
    fetchQuestions();
  }, []);
  
  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${API}/onboarding/questions`);
      setQuestions(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load questions",
        variant: "destructive",
      });
    }
  };
  
  const handleAnswer = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };
  
  const handleSubmit = async () => {
    setLoading(true);
    
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        question_id: questionId,
        answer: answer
      }));
      
      await axios.post(`${API}/companions/onboard`, {
        user_id: user.id,
        answers: answerArray
      });
      
      toast({
        title: "Success!",
        description: "Your companion profile has been created successfully. Welcome to CompanionMatch!",
      });
      
      // Call the completion callback to update the parent state
      if (onComplete) {
        setTimeout(() => {
          onComplete();
        }, 2000);
      }
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete onboarding",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const renderQuestion = (question) => {
    const currentAnswer = answers[question.id];
    
    switch (question.question_type) {
      case 'slider':
        return (
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-gray-500">
              <span>{question.min_value}</span>
              <span>{question.max_value}</span>
            </div>
            <Slider
              value={[currentAnswer || 5]}
              onValueChange={([value]) => handleAnswer(question.id, value)}
              max={question.max_value}
              min={question.min_value}
              step={1}
              className="w-full"
            />
            <div className="text-center font-medium">
              Current: {currentAnswer || 5}
            </div>
          </div>
        );
        
      case 'multiple_choice':
        return (
          <RadioGroup
            value={currentAnswer || ''}
            onValueChange={(value) => handleAnswer(question.id, value)}
          >
            {question.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem value={option.value} id={`${question.id}-${option.value}`} />
                <Label htmlFor={`${question.id}-${option.value}`} className="flex-1">
                  {option.label}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );
        
      case 'tags':
        const selectedTags = Array.isArray(currentAnswer) ? currentAnswer : [];
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              {question.options?.map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`${question.id}-${option.value}`}
                    checked={selectedTags.includes(option.value)}
                    onCheckedChange={(checked) => {
                      const newTags = checked
                        ? [...selectedTags, option.value]
                        : selectedTags.filter(tag => tag !== option.value);
                      handleAnswer(question.id, newTags);
                    }}
                  />
                  <Label htmlFor={`${question.id}-${option.value}`} className="text-sm">
                    {option.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };
  
  const progress = ((currentPage + 1) / totalPages) * 100;
  
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-100 p-4"
    >
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Your Companion Profile</h1>
          <p className="text-gray-600">Help us understand your personality to create perfect matches</p>
        </div>
        
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-lg" />
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
              <CardTitle>Step {currentPage + 1} of {totalPages}</CardTitle>
              <span className="text-sm text-gray-500">{Math.round(progress)}% complete</span>
            </div>
            <Progress value={progress} className="w-full" />
          </CardHeader>
          
          <CardContent className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
              >
            {currentQuestions.map((question, index) => (
              <div key={question.id} className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <Label className="text-base font-semibold text-gray-900">
                    {question.question_text}
                  </Label>
                  {question.required && (
                    <span className="text-red-500 ml-1">*</span>
                  )}
                </div>
                {renderQuestion(question)}
                {index < currentQuestions.length - 1 && <hr className="my-6" />}
              </div>
            ))}
              </motion.div>
            </AnimatePresence>
            
            <div className="flex justify-between pt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))}
                disabled={currentPage === 0}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Previous
              </Button>
              
              {currentPage === totalPages - 1 ? (
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading ? "Creating Profile..." : "Complete Profile"}
                  <CheckCircle className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages - 1, prev + 1))}
                >
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
          </motion.div>
      </div>
    </motion.div>
  );
};

// Booking Modal Component
const BookingModal = ({ isOpen, onClose, companion }) => {
  const [bookingData, setBookingData] = useState({
    start_time: '',
    duration: 60,
    activity: '',
    note: ''
  });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const booking = {
        companion_id: companion.user_id,
        start_time: new Date(bookingData.start_time).toISOString(),
        duration: parseInt(bookingData.duration),
        activity: bookingData.activity,
        note: bookingData.note
      };

      await axios.post(`${API}/bookings`, booking);

      toast({
        title: "Booking Requested!",
        description: "Your booking request has been sent to the companion.",
      });

      onClose();
      setBookingData({ start_time: '', duration: 60, activity: '', note: '' });
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create booking request",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !companion) return null;

  // Get tomorrow's date as minimum
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDateTime = tomorrow.toISOString().slice(0, 16);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Book Session with {companion.name}</DialogTitle>
          <DialogDescription>
            Schedule a session with your chosen companion
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="start_time">Date & Time</Label>
            <Input
              id="start_time"
              type="datetime-local"
              min={minDateTime}
              value={bookingData.start_time}
              onChange={(e) => setBookingData({...bookingData, start_time: e.target.value})}
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="duration">Duration</Label>
            <Select 
              value={bookingData.duration.toString()} 
              onValueChange={(value) => setBookingData({...bookingData, duration: parseInt(value)})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="90">1.5 hours</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="activity">Activity</Label>
            <Select 
              value={bookingData.activity} 
              onValueChange={(value) => setBookingData({...bookingData, activity: value})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select activity" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="coffee">Coffee chat</SelectItem>
                <SelectItem value="walk">Walk & talk</SelectItem>
                <SelectItem value="movie">Movie together</SelectItem>
                <SelectItem value="food">Food exploration</SelectItem>
                <SelectItem value="games">Games & activities</SelectItem>
                <SelectItem value="conversation">Deep conversation</SelectItem>
                <SelectItem value="creative">Creative activities</SelectItem>
                <SelectItem value="other">Other (specify in note)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="note">Note (Optional)</Label>
            <Textarea
              id="note"
              placeholder="Any specific requests or what you'd like to do..."
              value={bookingData.note}
              onChange={(e) => setBookingData({...bookingData, note: e.target.value})}
              rows={3}
            />
          </div>
          
          <div className="flex space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? "Booking..." : `Book Session`}
              <Send className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Customer Dashboard Component
const CustomerDashboard = () => {
  const [companions, setCompanions] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [mood, setMood] = useState({ energy: 5, communication: 5, activity: 5 });
  const [filterByMood, setFilterByMood] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedCompanion, setSelectedCompanion] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('discover');
  const { user, logout } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchCompanions();
    fetchBookings();
  }, []);

  useEffect(() => {
    if (filterByMood) {
      fetchCompanions();
    }
  }, [mood, filterByMood]);

  const fetchCompanions = async () => {
    setLoading(true);
    try {
      let url = `${API}/companions`;
      if (filterByMood) {
        url += `?energy=${mood.energy}&communication=${mood.communication}&activity=${mood.activity}&onlyCompatible=true`;
      }
      
      const response = await axios.get(url);
      setCompanions(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch companions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get(`${API}/bookings`);
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleBookCompanion = (companion) => {
    setSelectedCompanion(companion);
    setBookingModalOpen(true);
  };

  const handleBookingComplete = () => {
    setBookingModalOpen(false);
    setSelectedCompanion(null);
    fetchBookings(); // Refresh bookings
  };

  if (loading && companions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading companions...</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-blue-100"
    >
      {/* Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-green-500 mr-3" />
              <h1 className="text-xl font-bold">CompanionMatch</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.full_name}</span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="discover">Discover Companions</TabsTrigger>
            <TabsTrigger value="bookings">My Bookings ({bookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="discover">
            {/* Mood Filter */}
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="mb-6 backdrop-blur-sm bg-white/80 border-0 shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/5 to-blue-500/5 rounded-lg" />
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  Mood Filter
                </CardTitle>
                <CardDescription>
                  Adjust your current mood to find compatible companions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Energy Level: {mood.energy}</Label>
                    <Slider
                      value={[mood.energy]}
                      onValueChange={([value]) => setMood(prev => ({...prev, energy: value}))}
                      max={10}
                      min={1}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Communication: {mood.communication}</Label>
                    <Slider
                      value={[mood.communication]}
                      onValueChange={([value]) => setMood(prev => ({...prev, communication: value}))}
                      max={10}
                      min={1}
                      step={1}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Activity Level: {mood.activity}</Label>
                    <Slider
                      value={[mood.activity]}
                      onValueChange={([value]) => setMood(prev => ({...prev, activity: value}))}
                      max={10}
                      min={1}
                      step={1}
                    />
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="filter-mood"
                    checked={filterByMood}
                    onCheckedChange={setFilterByMood}
                  />
                  <Label htmlFor="filter-mood">Only show compatible companions (55%+ match)</Label>
                </div>
              </CardContent>
            </Card>
            </motion.div>

            {/* Companions Grid */}
            <motion.div 
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {companions.map((companion) => (
                <motion.div key={companion.id} whileHover={{ y: -4, scale: 1.02 }} transition={{ type: "spring", stiffness: 300 }}>
                  <Card className="hover:shadow-xl transition-all duration-300 backdrop-blur-sm bg-white/90 border-0 overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <CardHeader className="pb-4">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${companion.name}`} />
                        <AvatarFallback>{companion.name?.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {companion.name}
                          </h3>
                          {companion.verified && (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                              ✓ Verified
                            </Badge>
                          )}
                          {companion.compatibility_score && companion.compatibility_score > 0.8 && (
                            <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-700 flex items-center gap-1">
                              <Sparkles className="w-3 h-3" />
                              Perfect Match
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Clock className="w-3 h-3" />
                          <span>{companion.availability}</span>
                          {companion.compatibility_score && (
                            <>
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span>{Math.round(companion.compatibility_score * 100)}% match</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {/* Bio */}
                    <p className="text-sm text-gray-600 leading-relaxed">{companion.bio_short}</p>
                    
                    {/* Today's Vibe */}
                    <div className="bg-blue-50 rounded-lg p-3">
                      <div className="flex items-center gap-1 mb-1">
                        <MessageCircle className="w-3 h-3 text-blue-500" />
                        <span className="text-xs font-medium text-blue-700">Today's vibe</span>
                      </div>
                      <p className="text-sm text-blue-800">{companion.vibe}</p>
                    </div>

                    {/* Micro Tags */}
                    <div className="flex flex-wrap gap-1">
                      {companion.micro_tags?.slice(0, 4).map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs flex items-center gap-1 hover:bg-blue-50 transition-colors">
                          {React.createElement(getMicroTagIcon(tag), { className: "w-3 h-3" })}
                          {tag}
                        </Badge>
                      ))}
                      {companion.micro_tags?.length > 4 && (
                        <Badge variant="outline" className="text-xs text-gray-500">
                          +{companion.micro_tags.length - 4} more
                        </Badge>
                      )}
                    </div>

                    {/* Price & Booking */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="text-sm">
                        <span className="font-semibold text-gray-900">₹{companion.price_per_hour}/hr</span>
                      </div>
                      <Button 
                        size="sm" 
                        onClick={() => handleBookCompanion(companion)}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        <Zap className="w-4 h-4 mr-1" />
                        Book Session
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                </motion.div>
              ))}
            </motion.div>

            {companions.length === 0 && !loading && (
              <Card>
                <CardContent className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No companions found</h3>
                  <p className="text-gray-500">
                    {filterByMood 
                      ? "Try adjusting your mood preferences or disable the compatibility filter."
                      : "No companions available at the moment."
                    }
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="bookings">
            <div className="space-y-4">
              {bookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">
                          Session with {booking.companion_name}
                        </h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(booking.start_time).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{booking.duration} minutes • {booking.activity}</span>
                          </div>
                          {booking.note && (
                            <div className="flex items-start gap-2">
                              <MessageCircle className="w-4 h-4 mt-0.5" />
                              <span>{booking.note}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="ml-4">
                        <Badge 
                          variant={
                            booking.status === 'accepted' ? 'default' : 
                            booking.status === 'rejected' ? 'destructive' : 
                            'secondary'
                          }
                        >
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                </motion.div>
              ))}

              {bookings.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
                    <p className="text-gray-500">Your booking requests will appear here.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={bookingModalOpen}
        onClose={() => {
          setBookingModalOpen(false);
          handleBookingComplete();
        }}
        companion={selectedCompanion}
      />
    </motion.div>
  );
};

// Companion Dashboard Component
const CompanionDashboard = () => {
  const [pendingBookings, setPendingBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [profile, setProfile] = useState(null);
  const [vibeUpdate, setVibeUpdate] = useState({ vibe: '', availability: '' });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('pending');
  const { user, logout } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchBookings();
    fetchProfile();
  }, []);

  const fetchBookings = async () => {
    try {
      const [pendingRes, allRes] = await Promise.all([
        axios.get(`${API}/bookings?status=requested`),
        axios.get(`${API}/bookings`)
      ]);
      
      setPendingBookings(pendingRes.data);
      setAllBookings(allRes.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const fetchProfile = async () => {
    try {
      // Use the dedicated endpoint to get companion profile
      const response = await axios.get(`${API}/companions/me`);
      if (response.data) {
        setProfile(response.data);
        setVibeUpdate({
          vibe: response.data.vibe || '',
          availability: response.data.availability || ''
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const handleBookingResponse = async (bookingId, status) => {
    try {
      if (status === 'accepted') {
        // Use the new dedicated accept endpoint
        await axios.post(`${API}/bookings/${bookingId}/accept`);
      } else {
        // Use the general patch endpoint for rejection
        await axios.patch(`${API}/bookings/${bookingId}?status=${status}`);
      }
      
      toast({
        title: "Success!",
        description: `Booking ${status} successfully.`,
      });
      
      fetchBookings();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update booking",
        variant: "destructive",
      });
    }
  };

  const handleVibeUpdate = async () => {
    setLoading(true);
    try {
      await axios.patch(`${API}/companions/vibe`, vibeUpdate);
      
      toast({
        title: "Success!",
        description: "Your vibe has been updated.",
      });
      
      fetchProfile();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update vibe",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-rose-100"
    >
      {/* Header */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-purple-500 mr-3" />
              <h1 className="text-xl font-bold">Companion Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Welcome, {user?.full_name}</span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto p-6">
        {/* Vibe Update Section */}
        {profile && (
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="mb-6 backdrop-blur-sm bg-white/80 border-0 shadow-lg">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 rounded-lg" />
            <CardHeader>
              <CardTitle>Update Your Vibe</CardTitle>
              <CardDescription>Let customers know your current mood and availability</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vibe">Today's Vibe</Label>
                <Textarea
                  id="vibe"
                  value={vibeUpdate.vibe}
                  onChange={(e) => setVibeUpdate({...vibeUpdate, vibe: e.target.value})}
                  placeholder="Share what you're in the mood for today..."
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="availability">Availability Status</Label>
                <Select 
                  value={vibeUpdate.availability} 
                  onValueChange={(value) => setVibeUpdate({...vibeUpdate, availability: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Available now">Available now</SelectItem>
                    <SelectItem value="Available later today">Available later today</SelectItem>
                    <SelectItem value="Available tomorrow">Available tomorrow</SelectItem>
                    <SelectItem value="Busy this week">Busy this week</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleVibeUpdate} disabled={loading}>
                {loading ? "Updating..." : "Update Vibe"}
              </Button>
            </CardContent>
          </Card>
          </motion.div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">Pending Requests ({pendingBookings.length})</TabsTrigger>
            <TabsTrigger value="all">All Bookings ({allBookings.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <div className="space-y-4">
              {pendingBookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <Card className="backdrop-blur-sm bg-white/90 border-0 shadow-lg hover:shadow-xl transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">
                          Request from {booking.customer_name}
                        </h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(booking.start_time).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{booking.duration} minutes • {booking.activity}</span>
                          </div>
                          {booking.note && (
                            <div className="flex items-start gap-2">
                              <MessageCircle className="w-4 h-4 mt-0.5" />
                              <span>"{booking.note}"</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => handleBookingResponse(booking.id, 'accepted')}
                        className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                      >
                        Accept
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleBookingResponse(booking.id, 'rejected')}
                      >
                        Decline
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                </motion.div>
              ))}

              {pendingBookings.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No pending requests</h3>
                    <p className="text-gray-500">New booking requests will appear here.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="all">
            <div className="space-y-4">
              {allBookings.map((booking) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className={`backdrop-blur-sm bg-white/90 border-0 shadow-lg hover:shadow-xl transition-all duration-200 border-l-4 ${
                  booking.status === 'accepted' ? 'border-l-green-500' :
                  booking.status === 'rejected' ? 'border-l-red-500' :
                  'border-l-yellow-500'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 mb-2">
                          Session with {booking.customer_name}
                        </h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(booking.start_time).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            <span>{booking.duration} minutes • {booking.activity}</span>
                          </div>
                          {booking.note && (
                            <div className="flex items-start gap-2">
                              <MessageCircle className="w-4 h-4 mt-0.5" />
                              <span>"{booking.note}"</span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="ml-4">
                        <Badge 
                          variant={
                            booking.status === 'accepted' ? 'default' : 
                            booking.status === 'rejected' ? 'destructive' : 
                            'secondary'
                          }
                        >
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                </motion.div>
              ))}

              {allBookings.length === 0 && (
                <Card>
                  <CardContent className="text-center py-12">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No bookings yet</h3>
                    <p className="text-gray-500">Your bookings will appear here once customers start requesting sessions.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, token } = useAuth();
  
  if (!token) {
    return <Navigate to="/" replace />;
  }
  
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return children;
};

// Main App Component
function App() {
  const { user, token } = useAuth();
  const [needsOnboarding, setNeedsOnboarding] = useState(null);
  
  useEffect(() => {
    if (user?.role === 'companion') {
      checkOnboardingStatus();
    } else {
      setNeedsOnboarding(false);
    }
  }, [user]);
  
  const checkOnboardingStatus = async () => {
    try {
      // Check if companion has completed onboarding using the onboarded flag
      const response = await axios.get(`${API}/users/me`);
      setNeedsOnboarding(!response.data.onboarded);
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      // If error, assume they need onboarding
      setNeedsOnboarding(true);
    }
  };
  
  // Show loading while checking onboarding status
  if (token && user?.role === 'companion' && needsOnboarding === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your profile...</p>
        </div>
      </div>
    );
  }
  
  // Show onboarding for companions who haven't completed it
  if (token && user?.role === 'companion' && needsOnboarding === true) {
    return <OnboardingWizard onComplete={() => setNeedsOnboarding(false)} />;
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
            <ProtectedRoute requiredRole="companion">
              <OnboardingWizard />
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              {user?.role === 'customer' ? <CustomerDashboard /> : <CompanionDashboard />}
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