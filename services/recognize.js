require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");

// Initialize the client. It automatically picks up the GEMINI_API_KEY from environment.
const ai = new GoogleGenAI({});

// Define the desired structured output schema (for clean, parsable data)
const ingredientSchema = {
    type: 'object',
    properties: {
        ingredients: {
            type: 'array',
            description: 'A list of distinct food ingredients identified in the photo.',
            items: {
                type: 'string',
                description: 'The name of a single ingredient.'
            }
        }
    },
    required: ['ingredients']
};

/**
 * Converts a buffer to a Part object for the Gemini API.
 * @param {Buffer} buffer - The image file buffer
 * @param {string} mimeType - The MIME type of the file
 * @returns {{inlineData: {data: string, mimeType: string}}}
 */
function bufferToGenerativePart(buffer, mimeType) {
    // Convert buffer to Base64 string
    const data = buffer.toString("base64");
    return {
        inlineData: {
            data,
            mimeType
        },
    };
}

/**
 * Recognizes ingredients from an image using Google Gemini AI
 * @param {Buffer} imageBuffer - The image file buffer
 * @param {string} mimeType - The MIME type of the image (e.g., 'image/jpeg', 'image/png')
 * @returns {Promise<{ingredients: string[]}>}
 */
async function recognizeIngredients(imageBuffer, mimeType = "image/jpeg") {
    try {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error("GEMINI_API_KEY is not set in environment variables");
        }

        const imagePart = bufferToGenerativePart(imageBuffer, mimeType);
        
        console.log("Sending image to Gemini for ingredient recognition...");
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-09-2025", // Multimodal model for image/text
            contents: [
                imagePart,
                { text: "Identify all the distinct food ingredients visible in this image. Return the list ONLY in the requested JSON format." }
            ],
            config: {
                responseMimeType: 'application/json',
                responseSchema: ingredientSchema,
                // Setting a low temperature forces more predictable, factual output
                temperature: 0.1 
            }
        });

        // The response text is a JSON string due to the config
        const resultJson = JSON.parse(response.text.trim()); 
        
        console.log("\n--- AI Recognition Result ---");
        console.log("Ingredients Found:", resultJson.ingredients);
        console.log("-----------------------------\n");
        
        return resultJson;
    } catch (error) {
        console.error("An error occurred during AI recognition:", error.message);
        throw new Error(`AI recognition failed: ${error.message}`);
    }
}

module.exports = {
    recognizeIngredients
};
