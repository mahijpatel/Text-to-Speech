# 🎤 Text-to-Speech Converter

A modern, interactive web application that converts text to speech using the browser's built-in Web Speech API. Features real-time text reading, voice customization, and an engaging user experience.

## ✨ Features

### Core Functionality
- **Instant Text-to-Speech**: Convert any English text to speech immediately
- **Multiple Voice Options**: Choose from available English voices on your system
- **Adjustable Speed & Pitch**: Fine-tune speech rate (0.5x - 2.0x) and pitch (0.5 - 2.0)
- **Full Playback Control**: Play, pause, resume, and stop functionality

### Interactive Features
- **Auto-Read While Typing**: Hear words read aloud as you type (with configurable delay)
- **Cursor Following**: Automatically reads the word at your current cursor position
- **Real-time Word Count**: See how many words you've typed
- **Progress Tracking**: Visual progress bar during speech playback

### User Experience
- **Modern, Responsive Design**: Beautiful gradient interface that works on all devices
- **Keyboard Shortcuts**: Quick access to common functions
- **Status Messages**: Clear feedback on all operations
- **Accessibility Features**: Proper focus states and screen reader support

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Web Speech API support (built into most modern browsers)
- English voice packs installed on your system

### Installation
1. Download or clone this repository
2. Open `index.html` in your web browser
3. Allow microphone permissions if prompted
4. Start typing and enjoy!

### Quick Start
1. **Type or paste text** into the text area
2. **Select a voice** from the dropdown (English voices only)
3. **Adjust speed and pitch** using the sliders
4. **Click Play** or use keyboard shortcuts
5. **Enable auto-read** to hear words as you type

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|---------|
| `Ctrl/Cmd + Enter` | Play text |
| `Ctrl/Cmd + Space` | Pause/Resume |
| `Esc` | Stop speech |
| `Tab` | Navigate between controls |

## 🎛️ Controls

### Voice Selection
- Dropdown menu showing available English voices
- Automatically filters for English language voices
- Default selection of first available voice

### Speed Control
- Range: 0.5x (slow) to 2.0x (fast)
- Real-time updates during playback
- Default: 1.0x (normal speed)

### Pitch Control
- Range: 0.5 (low) to 2.0 (high)
- Real-time updates during playback
- Default: 1.0 (normal pitch)

### Feature Toggles
- **Auto-read while typing**: Automatically reads words as you type
- **Follow cursor position**: Reads the word at your current cursor position

## 🔧 Technical Details

### Web Speech API
- Uses `SpeechSynthesis` interface for text-to-speech
- Supports multiple voices and languages
- Real-time speech synthesis with pause/resume capability

### Browser Compatibility
- **Chrome**: Full support with high-quality voices
- **Firefox**: Full support with system voices
- **Edge**: Full support with Windows voices
- **Safari**: Full support with macOS voices

### Voice Quality
- **Cloud-based voices**: Higher quality, requires internet
- **System voices**: Local processing, always available
- **English-only**: Optimized for English language support

## 🎨 Design Features

### Visual Design
- Modern gradient background
- Clean, card-based layout
- Smooth animations and transitions
- Responsive design for all screen sizes

### User Interface
- Intuitive button layout
- Clear visual feedback
- Consistent color scheme
- Professional typography

## 🚨 Troubleshooting

### Common Issues

**No voices available:**
- Ensure you have English voice packs installed
- Try refreshing the page
- Check browser permissions

**Speech not working:**
- Verify Web Speech API is supported
- Check browser console for errors
- Ensure microphone permissions are granted

**Poor voice quality:**
- Try different voice options
- Adjust speed and pitch settings
- Use cloud-based voices if available

### Browser-Specific Notes

**Chrome:**
- Best voice quality
- May require internet connection for premium voices

**Firefox:**
- Good system voice support
- Stable performance

**Edge:**
- Excellent Windows voice integration
- High-quality system voices

## 📱 Mobile Support

- Fully responsive design
- Touch-friendly controls
- Optimized for mobile browsers
- Supports mobile speech synthesis

## 🔒 Privacy & Security

- **No data collection**: All processing happens locally
- **No external APIs**: Uses only browser built-in features
- **No text storage**: Text is not saved or transmitted
- **Local processing**: Speech synthesis runs on your device

## 🎯 Use Cases

### Educational
- Reading practice for students
- Language learning assistance
- Accessibility for reading difficulties

### Professional
- Document review and proofreading
- Presentation practice
- Accessibility compliance

### Personal
- Reading long articles
- Proofreading emails
- Accessibility support

## 🤝 Contributing

This is a simple, self-contained application. If you'd like to contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Web Speech API specification
- Modern browser implementations
- CSS Grid and Flexbox for layout
- Inter font family for typography

---

**Enjoy your text-to-speech experience! 🎉**

For questions or issues, please check the troubleshooting section or create an issue in the repository.
