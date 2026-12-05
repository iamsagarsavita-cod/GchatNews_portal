import {
  FaBriefcase,
  FaFutbol,
  FaGlobe,
  FaHeartbeat,
  FaLaptop,
  FaNewspaper,
  FaFilm,
  FaFlask,
  FaLandmark,
} from "react-icons/fa";

export const categories = [
  { id: "general", label: "Top Headlines", Icon: FaNewspaper, tone: "blue", description: "The leading stories from around the world." },
  { id: "business", label: "Business", Icon: FaBriefcase, tone: "blue", description: "Markets, companies, and the global economy." },
  { id: "technology", label: "Technology", Icon: FaLaptop, tone: "violet", description: "Innovation, AI, and the digital world." },
  { id: "sports", label: "Sports", Icon: FaFutbol, tone: "green", description: "Teams, athletes, and the biggest games." },
  { id: "world", label: "World", Icon: FaGlobe, tone: "blue", description: "Developments and perspectives worldwide." },
  { id: "nation", label: "National", Icon: FaLandmark, tone: "orange", description: "The latest news from India and beyond." },
  { id: "health", label: "Health", Icon: FaHeartbeat, tone: "red", description: "Health, medicine, and wellbeing." },
  { id: "science", label: "Science", Icon: FaFlask, tone: "violet", description: "Research and discoveries shaping tomorrow." },
  { id: "entertainment", label: "Entertainment", Icon: FaFilm, tone: "orange", description: "Film, culture, and the people behind it." },
];
