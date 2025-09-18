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
import { Slider } from './components/ui/slider';
import { RadioGroup, RadioGroupItem } from './components/ui/radio-group';
import { Checkbox } from './components/ui/checkbox';
import { Progress } from './components/ui/progress';
import { Separator } from './components/ui/separator';
import { useToast } from './hooks/use-toast';
import { Toaster } from './components/ui/toaster';

// Icons
import { Heart, Users, Star, MessageCircle, Activity, Shield, ArrowRight, ArrowLeft, LogOut, CheckCircle } from 'lucide-react';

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

// Landing Page Component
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
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-amber-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-rose-500 to-amber-500 rounded-full p-3">
              <Heart className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CompanionMatch</h1>
          <p className="text-gray-600">Find your perfect companion for meaningful connections</p>
        </div>

        <Card>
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
                    value={formData.user_type} 
                    onValueChange={(value) => setFormData({...formData, user_type: value})}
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
      </div>
    </div>
  );
};

// Onboarding Component for Companions
const OnboardingFlow = () => {
  const [questions, setQuestions] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  
  const questionsPerPage = 5;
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
  
  const handleAnswerChange = (questionId, answer) => {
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
      
      const response = await axios.post(`${API}/onboarding/submit`, {
        companion_id: user.id,
        answers: answerArray
      });
      
      toast({
        title: "🎉 Profile Created Successfully!",
        description: "Your companion profile has been generated. Welcome to CompanionMatch!",
      });
      
      // Wait a moment then reload to trigger proper redirect
      setTimeout(() => {
        window.location.reload();
      }, 2000);
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit onboarding",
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
              value={[currentAnswer || question.min_value]}
              onValueChange={([value]) => handleAnswerChange(question.id, value)}
              max={question.max_value}
              min={question.min_value}
              step={1}
              className="w-full"
            />
            <div className="text-center font-medium">
              Current: {currentAnswer || question.min_value}
            </div>
          </div>
        );
        
      case 'multiple_choice':
        return (
          <RadioGroup
            value={currentAnswer || ''}
            onValueChange={(value) => handleAnswerChange(question.id, value)}
          >
            {question.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <RadioGroupItem value={option.value} id={`${question.id}-${option.value}`} />
                <Label htmlFor={`${question.id}-${option.value}`}>{option.label}</Label>
              </div>
            ))}
          </RadioGroup>
        );
        
      case 'tags':
        const selectedTags = currentAnswer || [];
        return (
          <div className="space-y-3">
            {question.options?.map((option) => (
              <div key={option.value} className="flex items-center space-x-2">
                <Checkbox
                  id={`${question.id}-${option.value}`}
                  checked={selectedTags.includes(option.value)}
                  onCheckedChange={(checked) => {
                    const newTags = checked
                      ? [...selectedTags, option.value]
                      : selectedTags.filter(tag => tag !== option.value);
                    handleAnswerChange(question.id, newTags);
                  }}
                />
                <Label htmlFor={`${question.id}-${option.value}`}>{option.label}</Label>
              </div>
            ))}
          </div>
        );
        
      default:
        return null;
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">Help us understand you better to create perfect matches</p>
        </div>
        
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Page {currentPage + 1} of {totalPages}</CardTitle>
              <Progress value={((currentPage + 1) / totalPages) * 100} className="w-32" />
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {currentQuestions.map((question, index) => (
              <div key={question.id} className="space-y-3">
                <Label className="text-base font-medium">{question.question_text}</Label>
                {renderQuestion(question)}
                {index < currentQuestions.length - 1 && <Separator />}
              </div>
            ))}
            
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
      </div>
    </div>
  );
};

// Customer Dashboard Component
const CustomerDashboard = () => {
  const [mood, setMood] = useState({
    energy_preference: 5,
    communication_preference: 5,
    activity_preference: 5
  });
  const [matches, setMatches] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('matches');
  const [loading, setLoading] = useState(false);
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const findMatches = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/matching/find-matches`, mood);
      setMatches(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to find matches",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };
  
  const requestBooking = async (companionId) => {
    try {
      await axios.post(`${API}/bookings/request`, {
        customer_id: user.id,
        companion_id: companionId,
        mood_context: mood,
        message: "Hi! I'd love to connect with you."
      });
      
      toast({
        title: "Request Sent!",
        description: "Your booking request has been sent to the companion.",
      });
      
      // Refresh requests list to show new request
      fetchMyRequests();
      
      // Mark this companion as requested (you could also store this in state)
      setMatches(prev => prev.map(match => 
        match.companion_id === companionId 
          ? {...match, hasRequested: true}
          : match
      ));
      
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send booking request",
        variant: "destructive",
      });
    }
  };
  
  useEffect(() => {
    findMatches();
    fetchMyRequests();
  }, []);
  
  const fetchMyRequests = async () => {
    try {
      const response = await axios.get(`${API}/bookings/all`);
      setMyRequests(response.data);
    } catch (error) {
      console.error('Error fetching requests:', error);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-rose-500 mr-3" />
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
            <TabsTrigger value="matches">Find Matches</TabsTrigger>
            <TabsTrigger value="requests">My Requests ({myRequests.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="matches">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Mood Selector */}
              <div className="md:col-span-1">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Activity className="h-5 w-5 mr-2" />
                      Your Mood Today
                    </CardTitle>
                    <CardDescription>
                      Adjust these to find companions who match your current vibe
                    </CardDescription>
                  </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Energy Level: {mood.energy_preference}</Label>
                  <Slider
                    value={[mood.energy_preference]}
                    onValueChange={([value]) => setMood(prev => ({...prev, energy_preference: value}))}
                    max={10}
                    min={1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Calm</span>
                    <span>Energetic</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>Communication Style: {mood.communication_preference}</Label>
                  <Slider
                    value={[mood.communication_preference]}
                    onValueChange={([value]) => setMood(prev => ({...prev, communication_preference: value}))}
                    max={10}
                    min={1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Gentle</span>
                    <span>Direct</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>Activity Preference: {mood.activity_preference}</Label>
                  <Slider
                    value={[mood.activity_preference]}
                    onValueChange={([value]) => setMood(prev => ({...prev, activity_preference: value}))}
                    max={10}
                    min={1}
                    step={1}
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Relaxed</span>
                    <span>Active</span>
                  </div>
                </div>
                
                <Button onClick={findMatches} className="w-full" disabled={loading}>
                  {loading ? "Finding Matches..." : "Find Matches"}
                </Button>
              </CardContent>
            </Card>
          </div>
          
          {/* Matches List */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Matches</h2>
              <Badge variant="secondary">{matches.length} companions found</Badge>
            </div>
            
            <div className="space-y-4">
              {matches.map((match, index) => (
                <Card key={match.companion_id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">Companion #{index + 1}</h3>
                        <p className="text-gray-600 mb-3">{match.explanation}</p>
                        
                        <div className="flex flex-wrap gap-2 mb-4">
                          <Badge variant="outline" className="flex items-center">
                            <Star className="h-3 w-3 mr-1" />
                            {(match.compatibility_score * 100).toFixed(0)}% match
                          </Badge>
                          <Badge variant="outline">
                            Energy: {(match.score_breakdown.energy * 100).toFixed(0)}%
                          </Badge>
                          <Badge variant="outline">
                            Communication: {(match.score_breakdown.communication * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        <div className="text-right mb-2">
                          <div className="text-2xl font-bold text-green-600">
                            {(match.compatibility_score * 100).toFixed(0)}%
                          </div>
                          <div className="text-sm text-gray-500">compatibility</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Great conversation
                        </div>
                        <div className="flex items-center">
                          <Shield className="h-4 w-4 mr-1" />
                          High safety
                        </div>
                      </div>
                      
                      <Button 
                        onClick={() => requestBooking(match.companion_id)}
                        disabled={match.hasRequested || myRequests.some(req => req.companion_id === match.companion_id)}
                      >
                        {match.hasRequested || myRequests.some(req => req.companion_id === match.companion_id) 
                          ? "Request Sent" 
                          : "Send Request"
                        }
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {matches.length === 0 && !loading && (
                <Card>
                  <CardContent className="text-center py-12">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No matches found</h3>
                    <p className="text-gray-500 mb-4">Try adjusting your mood preferences to find compatible companions.</p>
                    <Button onClick={findMatches}>Search Again</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </TabsContent>
      
      <TabsContent value="requests">
        <Card>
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
                        <p className="text-sm text-gray-600 mt-1">
                          {request.message || "Hi! I'd love to connect with you."}
                        </p>
                        <div className="text-xs text-gray-500 mt-2">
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
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No requests sent yet</h3>
                  <p className="text-gray-500">Go to the matches tab to find and request companions.</p>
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

// Companion Dashboard Component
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
      fetchBookings(); // Refresh pending bookings
      fetchAllBookings(); // Refresh all bookings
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
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-rose-500 mr-3" />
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
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">Pending Requests ({bookings.length})</TabsTrigger>
            <TabsTrigger value="all">All Requests ({allBookings.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="pending">
            <div className="space-y-4">
              {bookings.map((booking) => (
                <Card key={booking.id}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Request from Customer</h3>
                        <p className="text-gray-600 mb-2">
                          {booking.message || "A customer would like to book a session with you."}
                        </p>
                        <div className="text-sm text-gray-500">
                          Customer Preferences: Energy {booking.mood_context.energy_preference}/10, 
                          Communication {booking.mood_context.communication_preference}/10, 
                          Activity {booking.mood_context.activity_preference}/10
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-3">
                      <Button
                        onClick={() => respondToBooking(booking.id, 'accepted')}
                        className="bg-green-600 hover:bg-green-700"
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
                <Card key={booking.id} className={`border-l-4 ${
                  booking.status === 'accepted' ? 'border-l-green-500' :
                  booking.status === 'declined' ? 'border-l-red-500' :
                  'border-l-yellow-500'
                }`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">
                          Request from {booking.customer_name}
                        </h3>
                        <p className="text-gray-600 mb-2">
                          {booking.message || "A customer would like to book a session with you."}
                        </p>
                        <div className="text-sm text-gray-500 mb-2">
                          Received: {new Date(booking.created_at).toLocaleDateString()}
                        </div>
                        {booking.status === 'accepted' && (
                          <div className="text-sm text-green-600 font-medium">
                            ✅ Session matched! You can now connect with {booking.customer_name}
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
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No requests yet</h3>
                  <p className="text-gray-500">Booking requests will appear here once customers start requesting sessions.</p>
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
  const [needsOnboarding, setNeedsOnboarding] = useState(null); // null = checking, true = needs, false = completed
  
  useEffect(() => {
    // Check if companion needs onboarding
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
      // If error, assume they need onboarding
      setNeedsOnboarding(true);
    }
  };
  
  // Show loading while checking onboarding status
  if (token && user?.user_type === 'companion' && needsOnboarding === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Checking your profile...</p>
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
              {user?.user_type === 'customer' ? <CustomerDashboard /> : <CompanionDashboard />}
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