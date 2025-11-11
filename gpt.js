import OpenAI, { toFile } from "openai"
import fs from "fs"
import path from "path"
import mime from "mime-types"
import dotenv from "dotenv"

dotenv.config()

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})



// Your quiz data
const quizData = {
  colorPalette: ["blue", "green", "brown"],
  comfortElements: ["plants", "aquarium", "hometheater", "sculptures"],
  decorationStyles: ["tropical"],
  textures: ["wood", "iron"],
}

// The environment folders
const environments = ["kitchen", "bathroom", "living_room", "room","empty"]

/**
 * Get the next generation number by finding the latest number in the output folder
 */
function getNextGenerationNumber() {
  const outputBaseDir = path.resolve("./output")
  
  // Create output directory if it doesn't exist
  if (!fs.existsSync(outputBaseDir)) {
    return 1
  }

  // Read all folders in the output directory
  const folders = fs.readdirSync(outputBaseDir, { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => dirent.name)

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

async function decorateImage(env, imageFile, generationNumber) {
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

  const prompt = `
    Decorate this ${env} based on these details:
    - Color palette: ${quizData.colorPalette.join(", ")}
    - Comfort elements: ${quizData.comfortElements.join(", ")}
    - Decoration style: ${quizData.decorationStyles.join(", ")}
    - Textures: ${quizData.textures.join(", ")}
    Keep the same proportions and layout of the original image — just redecorate it.
  `

  const outputDir = path.resolve(`./output/${generationNumber}/${env}`)
  fs.mkdirSync(outputDir, { recursive: true })

  try {
    const imageUpload = await toFile(
      fs.createReadStream(imagePath),
      path.basename(imagePath),
      { type: mimeType }
    )

    const result = await openai.images.edit({
      model: "gpt-image-1",
      image: imageUpload,
      prompt,
      size: "1024x1024",
    })

    const imageBase64 = result.data[0].b64_json
    const outFile = path.join(outputDir, `decorated_${imageFile}`)
    fs.writeFileSync(outFile, Buffer.from(imageBase64, "base64"))

    console.log(`✅ Decorated ${env}/${imageFile} → ${outFile}`)
  } catch (err) {
    console.error(`❌ Error on ${env}/${imageFile}:`, err.message)
  }
}

async function processAll() {
  // Get the next generation number
  const generationNumber = getNextGenerationNumber()
  console.log(`🎨 Starting generation #${generationNumber} for all environment images...`)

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

    for (const file of files) {
      tasks.push(decorateImage(env, file, generationNumber))
    }
  }

  await Promise.all(tasks)
  console.log(`✅ All environment images decorated successfully in generation #${generationNumber}!`)
}

processAll()
