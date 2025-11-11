import { GoogleGenerativeAI } from "@google/generative-ai"
import fs from "fs"
import path from "path"
import mime from "mime-types"
import dotenv from "dotenv"

dotenv.config()

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
const comfortOptions = [
  {
    id: "plants",
    label: "Plantas",
    image: "/images/partials/plantas.jpg",
    emoji: "🌿",
  },
  {
    id: "paintings",
    label: "Quadros",
    image: "/images/partials/quadros.jpg",
    emoji: "🖼️",
  },
  {
    id: "sculptures",
    label: "Escultura",
    image: "/images/partials/estatuas.jpg",
    emoji: "🗿",
  },
  {
    id: "fireplace",
    label: "Lareiras",
    image: "/images/partials/lareira.jpg",
    emoji: "🔥",
  },
  {
    id: "aquarium",
    label: "Aquário",
    image: "/images/partials/aquario.jpg",
    emoji: "🐠",
  },
  {
    id: "hometheater",
    label: "Home Theater",
    image: "/images/partials/home-theater.jpg",
    emoji: "🎬",
  },
  {
    id: "library",
    label: "Biblioteca",
    image: "/images/partials/biblioteca.jpg",
    emoji: "📚",
  },
  {
    id: "mirrors",
    label: "Espelhos",
    image: "/images/partials/espelhos.jpg",
    emoji: "🪞",
  },
  {
    id: "adega",
    label: "Adega",
    image: "/images/partials/adega.jpg",
    emoji: "🍷",
  },
  {
    id: "bar",
    label: "Bar de bebidas",
    image: "/images/partials/adega.jpg",
    emoji: "🍷",
  },
  {
    id: "frigobar",
    label: "Frigobar",
    image: "/images/partials/frigobar.jpg",
    emoji: "🍸",
  },
  {
    id: "mesa-de-bilhar-e-jantar",
    label: "Mesa de Bilhar",
    image: "/images/partials/mesa-de-bilhar.jpg",
    emoji: "🎱",
  },
]
const styles = [
  { value: "modern", label: "Moderno" },
  { value: "classic", label: "Clássico" },
  { value: "rustic", label: "Rústico" },
  { value: "minimalist", label: "Minimalista" },
  { value: "industrial", label: "Industrial" },
  { value: "scandinavian", label: "Escandinavo" },
  { value: "maximalist", label: "Maximalista" },
  { value: "contemporary", label: "Contemporâneo" },
  { value: "tropical", label: "Tropical" },
  { value: "vintage", label: "Retrô/Vintage" },
]

const colors = [
  { value: "white", label: "Branco" },
  { value: "beige", label: "Bege" },
  { value: "gray", label: "Cinza" },
  { value: "black", label: "Preto" },
  { value: "blue", label: "Azul" },
  { value: "green", label: "Verde" },
  { value: "yellow", label: "Amarelo" },
  { value: "red", label: "Vermelho" },
  { value: "purple", label: "Roxo" },
  { value: "pink", label: "Rosa" },
  { value: "brown", label: "Marrom" },
  { value: "navy", label: "Azul Marinho" },
]

const textures = [
  { value: "wood", label: "Madeira" },
  { value: "metal", label: "Metal" },
  { value: "stone", label: "Pedra" },
  { value: "leather", label: "Couro" },
]
// Quiz data will be generated randomly for each generation

// The environment folders
const environments = ["kitchen", "bathroom", "living_room", "room", "living_room_and_kitchen", "empty"]

/**
 * Get allowed comfort options for a specific environment
 * @param {string} env - Environment name
 * @returns {Array} Filtered comfort options array
 */
function getComfortOptionsForEnvironment(env) {
  const envLower = env.toLowerCase()
  
  // Map of environment to allowed comfort option IDs
  const environmentComfortMap = {
    kitchen: ["plants", "paintings", "sculptures", "mirrors"],
    bathroom: ["plants", "paintings", "sculptures", "mirrors"],
    living_room: [
      "plants",
      "paintings",
      "sculptures",
      "fireplace",
      "hometheater",
      "library",
      "mirrors",
      "adega",
      "bar",
      "frigobar",
      "mesa-de-bilhar-e-jantar",
    ],
    room: [
      "sculptures",
      "plants",
      "paintings",
      "aquarium",
      "hometheater",
      "mirrors",
      "frigobar",
    ],
    living_room_and_kitchen: [
      "plants",
      "paintings",
      "sculptures",
      "fireplace",
      "adega",
      "hometheater",
      "library",
      "mirrors",
      "bar",
      "frigobar",
      "mesa-de-bilhar-e-jantar",
    ],
    empty: ["plants", "paintings", "sculptures", "mirrors"],
  }

  // Get allowed IDs for this environment, or default to all if not found
  const allowedIds = environmentComfortMap[envLower] || comfortOptions.map(item => item.id)
  
  // Filter comfort options to only include allowed ones
  return comfortOptions.filter(option => allowedIds.includes(option.id))
}

/**
 * Get random elements from an array
 */
function getRandomElements(array, minCount, maxCount) {
  const count = Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount
  const shuffled = [...array].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

/**
 * Generate random comfort options for a specific environment
 * @param {string} env - Environment name
 * @returns {Object} Comfort elements data
 */
function generateRandomComfortOptions(env) {
  // Get comfort options allowed for this environment
  const allowedComfortOptions = getComfortOptionsForEnvironment(env)
  
  // 0 to 4 random comfortOptions (from allowed ones only)
  const maxComfortCount = Math.min(4, allowedComfortOptions.length)
  const selectedComfortOptions = getRandomElements(allowedComfortOptions, 0, maxComfortCount)
  const comfortElements = selectedComfortOptions.map((item) => item.id)

  return {
    comfortElements,
    // Also include full details for the JSON file
    comfortElementsDetails: selectedComfortOptions.map((item) => ({
      id: item.id,
      label: item.label,
      emoji: item.emoji,
    })),
  }
}

/**
 * Get the next generation number by finding the latest number in the output_random folder
 */
function getNextGenerationNumber() {
  const outputBaseDir = path.resolve("./output_random")

  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputBaseDir)) {
    return 1
  }

  // Read all folders in the output directory
  const folders = fs
    .readdirSync(outputBaseDir, { withFileTypes: true })
    .filter((dirent) => dirent.isDirectory())
    .map((dirent) => dirent.name)

  // Find the highest numeric folder number
  let maxNumber = 0
  for (const folder of folders) {
    const num = parseInt(folder, 10)
    if (!isNaN(num) && num > maxNumber) {
      maxNumber = num
    }
  }

  // Return next generation number
  return maxNumber + 1
}

async function decorateImage(env, imageFile, generationNumber, quizDataForEnv) {
  const imagePath = path.resolve(`./images/${env}/${imageFile}`)
  const mimeType = mime.lookup(imagePath)

  if (
    !mimeType ||
    !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
  ) {
    console.warn(
      `⚠️ Skipping ${imageFile} (unsupported type: ${mimeType || "unknown"})`
    )
    return
  }


  // const prompt = `
  //   Decorate this ${env} based on arquitecture design to one family with ALL SPACE DECORATED NOT CREATE ANY WALLS IN END OF PICTURE does with these details:
  //   you cannot change any window or door of positions based on original image,
  //   you cannot create walls to separate more things, you need fill all space
  //   you need put tv in front of chairs or where the user be simple
  //   this is one living room and kitchen, you need  has kitchen and living room separated please fill all spaces on image and please i need one complete living room and kitchen 
  //   - Decoration style: rustic
  //   - Comfort elements: plants , paintings,sculptures,fireplace, hometheater,library,adega,bar
  //    - Color palette: black and yellow
  //   - Textures: metal, wood, rock, leather
  //   you cannot put any forniture in upper of doors
  //   Keep the same proportions and layout of the original image — just redecorate it.
  // `
  const prompt = `
    Decorate this ${env} based on arquitecture design to one family does with these details:
  you need fill all space to see fornitures in alll things and you cannot create any wall
    you cannot change any window or door of positions based on original image
    you need put tv in front of chairs or where the user be simple, and please this is one living room and kitchen so please separate the spaces and
    - Decoration style: rustic
    - Comfort elements: plants , paintings,sculptures${
      env === "room" ? ", hometheater,library and not put sofas only tv in ho" : env.includes("bath") ? " shower sector and other bathrooms things" : " one dinner table to eat with my famility too" 
    }
     - Color palette: black and yellow
    - Textures: metal, wood, rock, leather
    ${
      env === "room"
        ? "need have one clothes cabinet"
        : env.includes("bath") ? "plaese i need one shower section and other things" : "one dinner table to eat with my famility too"
    }
    Keep the same proportions and layout of the original image — just redecorate it.
  `
  // edit user answr
  // const prompt = `
  // user says: Mova o sofá para a esquerda, Quero o painel da televisão de 100 polegadas grande no meio da sala, sendo o painel de madeira até o teto e coloque a lareira e o painel de pedra para onde a tv estava, para finalizar afaste o sofá do bar na direita.
  // keep the same image only change the user answer, keep with other things
  // `
  // const prompt = `
  //   Decorate this ${env} based on arquitecture design to one family does with these details:
  //   - Color palette: ${quizDataForEnv.colorPalette.join(", ")}
  //   - Comfort elements: ${quizDataForEnv.comfortElements.join(", ")}
  //   - Decoration style: ${quizDataForEnv.decorationStyles.join(", ")}
  //   - Textures: ${quizDataForEnv.textures.join(", ")}
  //   Keep the same proportions and layout of the original image — just redecorate it.
  // `

  const outputDir = path.resolve(`./output_random/${generationNumber}/${env}`)
  fs.mkdirSync(outputDir, { recursive: true })

  try {
    // Read image file as base64
    const imageBuffer = fs.readFileSync(imagePath)
    const imageBase64 = imageBuffer.toString("base64")

    // Get the Gemini model for image editing (gemini-2.5-flash-image)
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-image",
      generationConfig: {
        temperature: 0.7,
        topK: 128,
        topP: 1,
      },
    })

    // Prepare multimodal input with image and text prompt
    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mimeType,
      },
    }

    const structuralSection = `RESTRIÇÕES ESTRUTURAIS (NÃO ALTERAR):
- PAREDES, JANELAS e PORTAS devem ser preservadas integralmente (posições, dimensões, vãos, geometrias e perspectiva).
- Não criar, mover, remover ou redimensionar paredes, janelas ou portas.`

    const fullPrompt = `you are a professional decorator, please decorate the image based on the prompt: ${prompt} and keep the same proportions and layout of the original image — just redecorate it. and look ${structuralSection}`

    // Generate decorated image
    const result = await model.generateContent([fullPrompt, imagePart])

    // Extract image from response
    const response = await result.response
    let generatedImageData = null

    // Check if response has candidates
    if (!response.candidates || response.candidates.length === 0) {
      console.error(`❌ No candidates in response for ${env}/${imageFile}`)
      throw new Error("No candidates returned from Gemini")
    }

    // Log response structure for debugging
    console.log(`🔍 Processing response for ${env}/${imageFile}...`)
    console.log(`   Candidates count: ${response.candidates?.length || 0}`)

    // Try to extract image from response
    for (const candidate of response.candidates) {
      if (candidate.content && candidate.content.parts) {
        console.log(`   Parts count: ${candidate.content.parts.length}`)

        for (let i = 0; i < candidate.content.parts.length; i++) {
          const part = candidate.content.parts[i]

          // Check for image data
          if (part.inlineData && part.inlineData.mimeType) {
            console.log(
              `   Part ${i}: Found inlineData with mimeType: ${part.inlineData.mimeType}`
            )

            if (part.inlineData.mimeType.startsWith("image/")) {
              generatedImageData = part.inlineData.data
              console.log(
                `   ✅ Image data found! Size: ${
                  generatedImageData?.length || 0
                } bytes`
              )
              break
            }
          }

          // Check for text (sometimes model returns text instead)
          if (part.text) {
            console.log(
              `   Part ${i}: Found text response: ${part.text.substring(
                0,
                200
              )}...`
            )
            // If we got text, the model might not be returning images
            // This could indicate the model doesn't support image generation in this context
          }
        }
      }

      if (generatedImageData) break
    }

    // If no image found, check if there's text that might explain why
    if (!generatedImageData) {
      // Try to get any text from the response for better error message
      let textResponse = ""
      try {
        textResponse = response.text()
        if (textResponse) {
          console.error(`   Response text: ${textResponse.substring(0, 300)}`)
        }
      } catch (e) {
        // text() might fail if there's no text content
      }

      throw new Error(
        `No image data returned from Gemini. Response structure: ${JSON.stringify(
          {
            hasCandidates: !!response.candidates,
            candidatesCount: response.candidates?.length || 0,
            firstCandidateKeys: response.candidates?.[0]
              ? Object.keys(response.candidates[0])
              : [],
            textPreview: textResponse.substring(0, 200) || "No text response",
          }
        )}`
      )
    }

    const outFile = path.join(outputDir, `decorated_${imageFile}`)
    fs.writeFileSync(outFile, Buffer.from(generatedImageData, "base64"))

    console.log(`✅ Decorated ${env}/${imageFile} → ${outFile}`)
  } catch (err) {
    console.error(`❌ Error on ${env}/${imageFile}:`, err.message)
  }
}

/**
 * Generate a single image for a specific file
 * @param {string} env - Environment name (e.g., "empty", "kitchen", "bathroom")
 * @param {string} imageFile - Image filename (e.g., "salavazia2.jpg")
 */
async function generateSingleImage(env, imageFile) {
  console.log(`🎨 Generating single image for ${env}/${imageFile}...`)
  
  // Get the next generation number
  const generationNumber = getNextGenerationNumber()
  
  // Create the generation folder
  const generationDir = path.resolve(`./output_random/${generationNumber}`)
  fs.mkdirSync(generationDir, { recursive: true })
  
  // Generate random quiz data for shared attributes (colors, styles, textures)
  const sharedQuizData = {
    // 1 random style
    selectedStyles: getRandomElements(styles, 1, 1),
    // 0 to 3 random colors
    selectedColors: getRandomElements(colors, 0, 3),
    // Exactly 2 random textures
    selectedTextures: getRandomElements(textures, 2, 2),
  }
  
  const sharedData = {
    decorationStyles: sharedQuizData.selectedStyles.map((item) => item.value),
    colorPalette: sharedQuizData.selectedColors.map((item) => item.value),
    textures: sharedQuizData.selectedTextures.map((item) => item.value),
    stylesDetails: sharedQuizData.selectedStyles.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    colorsDetails: sharedQuizData.selectedColors.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    texturesDetails: sharedQuizData.selectedTextures.map((item) => ({
      value: item.value,
      label: item.label,
    })),
  }
  
  console.log(`📋 Random quiz data generated:`)
  console.log(`   Colors: ${sharedData.colorPalette.length} - ${sharedData.colorsDetails.map(c => c.label).join(", ") || "None"}`)
  console.log(`   Styles: ${sharedData.decorationStyles.length} - ${sharedData.stylesDetails.map(s => s.label).join(", ") || "None"}`)
  console.log(`   Textures: ${sharedData.textures.length} - ${sharedData.texturesDetails.map(t => t.label).join(", ")}`)
  
  // Generate environment-specific comfort options
  const envComfortData = generateRandomComfortOptions(env)
  
  // Combine with shared data
  const fullQuizData = {
    ...sharedData,
    comfortElements: envComfortData.comfortElements,
    comfortElementsDetails: envComfortData.comfortElementsDetails,
  }
  
  console.log(`   Comfort elements: ${fullQuizData.comfortElements.length} - ${fullQuizData.comfortElementsDetails.map(c => c.label).join(", ") || "None"}`)
  
  // Decorate the image
  await decorateImage(env, imageFile, generationNumber, fullQuizData)
  
  // Save quiz data as JSON in the generation folder root
  const quizDataPath = path.join(generationDir, "quizData.json")
  const quizDataToSave = {
    [env]: fullQuizData
  }
  fs.writeFileSync(
    quizDataPath,
    JSON.stringify(quizDataToSave, null, 2),
    "utf-8"
  )
  console.log(`💾 Quiz data saved to: ${quizDataPath}`)
  console.log(`✅ Single image generation completed!`)
  console.log(`📁 Output folder: ${generationDir}`)
}

async function processAll() {
  // Get the next generation number
  const generationNumber = getNextGenerationNumber()
  
  console.log(
    `🎨 Starting generation #${generationNumber} for all environment images...`
  )

  // Create the generation folder
  const generationDir = path.resolve(`./output_random/${generationNumber}`)
  fs.mkdirSync(generationDir, { recursive: true })
  
  // Generate random quiz data for shared attributes (colors, styles, textures)
  const sharedQuizData = {
    // 0 to 3 random styles
    selectedStyles: getRandomElements(styles, 1, 1),
    // 0 to 3 random colors
    selectedColors: getRandomElements(colors, 0, 3),
    // Exactly 2 random textures
    selectedTextures: getRandomElements(textures, 2, 2),
  }
  
  const sharedData = {
    decorationStyles: sharedQuizData.selectedStyles.map((item) => item.value),
    colorPalette: sharedQuizData.selectedColors.map((item) => item.value),
    textures: sharedQuizData.selectedTextures.map((item) => item.value),
    stylesDetails: sharedQuizData.selectedStyles.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    colorsDetails: sharedQuizData.selectedColors.map((item) => ({
      value: item.value,
      label: item.label,
    })),
    texturesDetails: sharedQuizData.selectedTextures.map((item) => ({
      value: item.value,
      label: item.label,
    })),
  }
  
  console.log(`📋 Shared quiz data generated:`)
  console.log(`   Colors: ${sharedData.colorPalette.length} - ${sharedData.colorsDetails.map(c => c.label).join(", ") || "None"}`)
  console.log(`   Styles: ${sharedData.decorationStyles.length} - ${sharedData.stylesDetails.map(s => s.label).join(", ") || "None"}`)
  console.log(`   Textures: ${sharedData.textures.length} - ${sharedData.texturesDetails.map(t => t.label).join(", ")}`)

  // Generate quiz data for each environment (with environment-specific comfort options)
  const allQuizData = {}
  const tasks = []

  for (const env of environments) {
    const folderPath = `./images/${env}`
    if (!fs.existsSync(folderPath)) {
      console.warn(`⚠️ Folder not found: ${folderPath}`)
      continue
    }

    const files = fs
      .readdirSync(folderPath)
      .filter((f) => /\.(jpg|jpeg|png|webp)$/i.test(f))

    if (files.length === 0) {
      console.warn(`⚠️ No images found in ${folderPath}`)
      continue
    }

    // Generate environment-specific comfort options
    const envComfortData = generateRandomComfortOptions(env)
    
    // Combine with shared data
    const fullQuizData = {
      ...sharedData,
      comfortElements: envComfortData.comfortElements,
      comfortElementsDetails: envComfortData.comfortElementsDetails,
    }
    
    allQuizData[env] = fullQuizData
    
    console.log(`   ${env}: ${fullQuizData.comfortElements.length} comfort elements - ${fullQuizData.comfortElementsDetails.map(c => c.label).join(", ") || "None"}`)

    for (const file of files) {
      tasks.push(decorateImage(env, file, generationNumber, fullQuizData))
    }
  }
  
  // Save all quiz data as JSON in the generation folder root
  const quizDataPath = path.join(generationDir, "quizData.json")
  fs.writeFileSync(
    quizDataPath,
    JSON.stringify(allQuizData, null, 2),
    "utf-8"
  )
  console.log(`💾 Quiz data saved to: ${quizDataPath}`)

  await Promise.all(tasks)
  console.log(
    `✅ All environment images decorated successfully in generation #${generationNumber}!`
  )
  console.log(`📁 Output folder: ${generationDir}`)
}

// Uncomment one of the following lines to run:

// Generate all images for all environments
// processAll()

// Generate single image for a specific file
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_s7.jpg");
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_p1.jpg");
generateSingleImage("living_room_and_kitchen", "decorated_decorated_decorated_p3.jpg");
// generateSingleImage("living_room_and_kitchen", "s8.jpg");
// generateSingleImage("living_room_and_kitchen", "s9.jpg");
// generateSingleImage("living_room_and_kitchen", "s10.jpg");
// generateSingleImage("living_room_and_kitchen", "s11.jpg");
// generateSingleImage("living_room_and_kitchen", "gigante.jpg")
