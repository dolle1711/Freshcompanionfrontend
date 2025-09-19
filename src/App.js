import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  Coffee, 
  BookOpen, 
  Music, 
  Camera, 
  MapPin, 
  Star,
  Calendar,
  Clock,
  User,
  MessageCircle,
  Sparkles,
  ChevronRight,
  Filter,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Input } from './components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';
import { Slider } from './components/ui/slider';
import { Switch } from './components/ui/switch';
import './App.css';

// Mock data for demonstration
const mockCompanions = [
  {
    id: 1,
    name: "Emma Thompson",
    age: 28,
    bio: "Creative soul who loves coffee chats and meaningful conversations",
    tags: ["coffee", "creative", "books", "music"],
    rating: 4.9,
    price: 45,
    image: "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400",
    compatibility: 92,
    availability: "Available now",
    location: "Downtown"
  },
  {
    id: 2,
    name: "David Chen",
    age: 32,
    bio: "Tech enthusiast and nature lover, perfect for outdoor adventures",
    tags: ["tech", "nature", "hiking", "photography"],
    rating: 4.8,
    price: 50,
    image: "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400",
    compatibility: 87,
    availability: "Available later",
    location: "Uptown"
  },
  {
    id: 3,
    name: "Sophia Rodriguez",
    age: 26,
    bio: "Fitness enthusiast and wellness coach, great for active sessions",
    tags: ["fitness", "wellness", "yoga", "healthy-living"],
    rating: 4.9,
    price: 55,
    image: "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400",
    compatibility: 94,
    availability: "Available now",
    location: "Midtown"
  }
];

const tagIcons = {
  coffee: Coffee,
  creative: Sparkles,
  books: BookOpen,
  music: Music,
  tech: Camera,
  nature: MapPin,
  hiking: MapPin,
  photography: Camera,
  fitness: Heart,
  wellness: Heart,
  yoga: Heart,
  "healthy-living": Heart
};

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
};

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.5
};

function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [userType, setUserType] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [moodFilters, setMoodFilters] = useState({
    energy: [7],
    communication: [8],
    activity: [6]
  });
  const [showCompatibleOnly, setShowCompatibleOnly] = useState(false);

  const handleLogin = (type) => {
    setUserType(type);
    setIsLoggedIn(true);
    setCurrentView(type === 'customer' ? 'customer-dashboard' : 'companion-dashboard');
  };

  const CompanionCard = ({ companion }) => {
    const IconComponent = tagIcons[companion.tags[0]] || Heart;
    
    return (
      <motion.div
        whileHover={{ y: -8, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Card className="overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
          <div className="relative">
            <img 
              src={companion.image} 
              alt={companion.name}
              className="w-full h-48 object-cover"
            />
            <div className="absolute top-4 right-4">
              {companion.compatibility >= 90 && (
                <Badge className="bg-gradient-to-r from-pink-500 to-purple-600 text-white border-0">
                  <Sparkles className="w-3 h-3 mr-1" />
                  Perfect Match
                </Badge>
              )}
            </div>
            <div className="absolute bottom-4 left-4">
              <Badge variant="secondary" className="bg-white/90 backdrop-blur-sm">
                {companion.compatibility}% match
              </Badge>
            </div>
          </div>
          
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xl font-bold text-gray-900">{companion.name}</h3>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{companion.rating}</span>
              </div>
            </div>
            
            <p className="text-gray-600 mb-4 line-clamp-2">{companion.bio}</p>
            
            <div className="flex flex-wrap gap-2 mb-4">
              {companion.tags.slice(0, 3).map((tag, index) => {
                const TagIcon = tagIcons[tag] || Heart;
                return (
                  <Badge key={index} variant="outline" className="flex items-center gap-1">
                    <TagIcon className="w-3 h-3" />
                    {tag}
                  </Badge>
                );
              })}
            </div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-500">
                <MapPin className="w-4 h-4 mr-1" />
                {companion.location}
              </div>
              <div className="flex items-center text-sm text-gray-500">
                <Clock className="w-4 h-4 mr-1" />
                {companion.availability}
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold text-gray-900">
                ${companion.price}
                <span className="text-sm font-normal text-gray-500">/hour</span>
              </div>
              
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                    Book Session
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Book a Session with {companion.name}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Date & Time</label>
                      <Input type="datetime-local" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Duration</label>
                      <select className="w-full p-2 border rounded-md">
                        <option>1 hour</option>
                        <option>2 hours</option>
                        <option>3 hours</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Activity</label>
                      <select className="w-full p-2 border rounded-md">
                        <option>Coffee & Conversation</option>
                        <option>Walk & Talk</option>
                        <option>Creative Activity</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <Button className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                      Confirm Booking - ${companion.price}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  const LandingPage = () => (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50"
    >
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6"
          >
            CompanionMatch
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
          >
            Connect with meaningful companions for authentic conversations, shared activities, and genuine human connection.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button 
              onClick={() => handleLogin('customer')}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-4 text-lg"
            >
              <User className="w-5 h-5 mr-2" />
              Find a Companion
            </Button>
            <Button 
              onClick={() => handleLogin('companion')}
              size="lg"
              variant="outline"
              className="border-2 border-purple-600 text-purple-600 hover:bg-purple-600 hover:text-white transition-all duration-300 px-8 py-4 text-lg"
            >
              <Heart className="w-5 h-5 mr-2" />
              Become a Companion
            </Button>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto"
        >
          <Card className="text-center p-6 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 text-blue-600" />
            <h3 className="text-xl font-semibold mb-2">Meaningful Conversations</h3>
            <p className="text-gray-600">Connect through authentic dialogue and shared experiences</p>
          </Card>
          
          <Card className="text-center p-6 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-purple-600" />
            <h3 className="text-xl font-semibold mb-2">Perfect Matching</h3>
            <p className="text-gray-600">AI-powered compatibility scoring for ideal connections</p>
          </Card>
          
          <Card className="text-center p-6 bg-white/70 backdrop-blur-sm border-0 shadow-lg">
            <Heart className="w-12 h-12 mx-auto mb-4 text-pink-600" />
            <h3 className="text-xl font-semibold mb-2">Safe & Verified</h3>
            <p className="text-gray-600">All companions are verified for your peace of mind</p>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );

  const CustomerDashboard = () => (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Find Your Perfect Companion</h1>
            <p className="text-gray-600">Discover meaningful connections based on your preferences</p>
          </div>
          <Button 
            onClick={() => setCurrentView('landing')}
            variant="outline"
          >
            Logout
          </Button>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1">
            <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Filter className="w-5 h-5 mr-2" />
                Mood Filters
              </h3>
              
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Energy Level: {moodFilters.energy[0]}</label>
                  <Slider
                    value={moodFilters.energy}
                    onValueChange={(value) => setMoodFilters({...moodFilters, energy: value})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Communication: {moodFilters.communication[0]}</label>
                  <Slider
                    value={moodFilters.communication}
                    onValueChange={(value) => setMoodFilters({...moodFilters, communication: value})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Activity Level: {moodFilters.activity[0]}</label>
                  <Slider
                    value={moodFilters.activity}
                    onValueChange={(value) => setMoodFilters({...moodFilters, activity: value})}
                    max={10}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={showCompatibleOnly}
                    onCheckedChange={setShowCompatibleOnly}
                  />
                  <label className="text-sm">Only show 80%+ matches</label>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-3">
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  placeholder="Search companions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/80 backdrop-blur-sm border-0 shadow-lg"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence>
                {mockCompanions
                  .filter(companion => 
                    companion.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
                    (!showCompatibleOnly || companion.compatibility >= 80)
                  )
                  .map((companion, index) => (
                    <motion.div
                      key={companion.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <CompanionCard companion={companion} />
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const CompanionDashboard = () => (
    <motion.div
      initial="initial"
      animate="in"
      exit="out"
      variants={pageVariants}
      transition={pageTransition}
      className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Companion Dashboard</h1>
            <p className="text-gray-600">Manage your bookings and profile</p>
          </div>
          <Button 
            onClick={() => setCurrentView('landing')}
            variant="outline"
          >
            Logout
          </Button>
        </div>

        <Tabs defaultValue="bookings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="bookings">My Bookings</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
          </TabsList>

          <TabsContent value="bookings" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="p-0 mb-4">
                  <CardTitle className="flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Upcoming Sessions
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                      <div>
                        <p className="font-medium">Coffee with Alice</p>
                        <p className="text-sm text-gray-600">Today, 2:00 PM</p>
                      </div>
                      <Badge>Confirmed</Badge>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-purple-50 rounded-lg">
                      <div>
                        <p className="font-medium">Walk with Bob</p>
                        <p className="text-sm text-gray-600">Tomorrow, 10:00 AM</p>
                      </div>
                      <Badge variant="outline">Pending</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="p-0 mb-4">
                  <CardTitle className="flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Recent Reviews
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="space-y-4">
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="flex items-center mb-2">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <span className="ml-2 text-sm text-gray-600">Sarah M.</span>
                      </div>
                      <p className="text-sm">"Amazing conversation and great energy!"</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile">
            <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="p-0 mb-6">
                <CardTitle>Profile Settings</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Bio</label>
                    <textarea 
                      className="w-full p-3 border rounded-lg resize-none"
                      rows="4"
                      placeholder="Tell people about yourself..."
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Hourly Rate</label>
                    <Input type="number" placeholder="45" />
                  </div>
                  <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
                    Update Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="earnings">
            <Card className="p-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader className="p-0 mb-6">
                <CardTitle>Earnings Overview</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="text-center p-6 bg-green-50 rounded-lg">
                    <p className="text-3xl font-bold text-green-600">$1,250</p>
                    <p className="text-sm text-gray-600">This Month</p>
                  </div>
                  <div className="text-center p-6 bg-blue-50 rounded-lg">
                    <p className="text-3xl font-bold text-blue-600">$4,800</p>
                    <p className="text-sm text-gray-600">Total Earned</p>
                  </div>
                  <div className="text-center p-6 bg-purple-50 rounded-lg">
                    <p className="text-3xl font-bold text-purple-600">24</p>
                    <p className="text-sm text-gray-600">Sessions This Month</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );

  return (
    <div className="App">
      <AnimatePresence mode="wait">
        {currentView === 'landing' && <LandingPage key="landing" />}
        {currentView === 'customer-dashboard' && <CustomerDashboard key="customer" />}
        {currentView === 'companion-dashboard' && <CompanionDashboard key="companion" />}
      </AnimatePresence>
    </div>
  );
}

export default App;