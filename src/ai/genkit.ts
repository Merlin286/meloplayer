import {genkit} from 'genkit';

// Since we are mocking the AI responses to run the app fully locally,
// no plugins are needed here. The AI flows will return hardcoded data.
export const ai = genkit({
  plugins: [],
});
