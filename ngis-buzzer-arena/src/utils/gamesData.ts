export interface GameMode {
  id: string;
  name: string;
  emoji: string;
  color: string;
  description: string;
  prompts: string[];
}

export const GAME_MODES: Record<string, GameMode> = {
  ACT_IT_OUT: {
    id: "ACT_IT_OUT",
    name: "Act It Out!",
    emoji: "🎭",
    color: "#EA4335", // Google Red
    description: "Act out the prompt without speaking! Your team must guess it before the timer runs out.",
    prompts: [
      "Quantum Computing",
      "Drone Delivery Driver",
      "Self-Driving Car Crash",
      "Robot Doing Yoga",
      "Artificial Intelligence taking over",
      "Searching Google for bugs",
      "Virtual Reality gaming failure",
      "Downloading a virus",
      "Loading spinner spinning forever",
      "Smart glasses recording video",
      "Coding at 3 AM",
      "Stack Overflow copy-pasting"
    ]
  },
  SKETCH_AND_GUESS: {
    id: "SKETCH_AND_GUESS",
    name: "Sketch & Guess",
    emoji: "🎨",
    color: "#FBBC05", // Google Yellow
    description: "Draw the prompt on a physical board or tablet! Your team must guess the sketch.",
    prompts: [
      "Supercomputer",
      "Cybernetic Brain",
      "Server Rack Fire",
      "Floppy Disk",
      "Satellite Launch",
      "Augmented Reality Glasses",
      "Computer Mouse Trap",
      "Database Tables",
      "WiFi router drop",
      "Python Eating Java (Coding)",
      "Smart Watch Charging",
      "A Cute Drone Pet"
    ]
  },
  MOVIE_MANIA: {
    id: "MOVIE_MANIA",
    name: "Movie Mania",
    emoji: "🎬",
    color: "#4285F4", // Google Blue
    description: "Identify the sci-fi or tech movie from the riddle, trivia, or act it out!",
    prompts: [
      "The Matrix (Dodging bullets in slow motion)",
      "Inception (Spinning a top to check reality)",
      "WALL-E (Robot collecting trash in space)",
      "Interstellar (Spinning spacecraft docking scene)",
      "Blade Runner (Testing if someone is a replicant)",
      "Iron Man (Building a reactor in a cave)",
      "Ex Machina (Dancing robot AI)",
      "Tron (Riding neon light cycles)",
      "Back to the Future (Charging a DeLorean with lightning)",
      "Star Wars (Jedi mind trick or lightsaber duel)"
    ]
  }
};
