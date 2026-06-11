'use client'

import { useState, useCallback, useSyncExternalStore } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Shield, Lock, Unlock, Key, Copy, Check, RotateCcw, ArrowRight, Info, BookOpen, AlertTriangle, Moon, Sun } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { useTheme } from 'next-themes'

// ===================== THEME TOGGLE =====================

function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" className="h-9 w-9">
        <Sun className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <Button
      variant="outline"
      size="icon"
      className="h-9 w-9"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      {theme === 'dark' ? (
        <Sun className="h-4 w-4 transition-transform" />
      ) : (
        <Moon className="h-4 w-4 transition-transform" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}

// ===================== CIPHER ALGORITHMS =====================

function caesarEncrypt(text: string, shift: number): string {
  return text.split('').map(char => {
    if (char.match(/[a-z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 97 + shift) % 26 + 26) % 26 + 97)
    }
    if (char.match(/[A-Z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 65 + shift) % 26 + 26) % 26 + 65)
    }
    return char
  }).join('')
}

function caesarDecrypt(text: string, shift: number): string {
  return caesarEncrypt(text, -shift)
}

function vigenereEncrypt(text: string, key: string): string {
  if (!key || key.length === 0) return text
  const normalizedKey = key.toUpperCase().replace(/[^A-Z]/g, '')
  if (normalizedKey.length === 0) return text

  let keyIndex = 0
  return text.split('').map(char => {
    if (char.match(/[a-z]/)) {
      const shift = normalizedKey.charCodeAt(keyIndex % normalizedKey.length) - 65
      keyIndex++
      return String.fromCharCode(((char.charCodeAt(0) - 97 + shift) % 26 + 26) % 26 + 97)
    }
    if (char.match(/[A-Z]/)) {
      const shift = normalizedKey.charCodeAt(keyIndex % normalizedKey.length) - 65
      keyIndex++
      return String.fromCharCode(((char.charCodeAt(0) - 65 + shift) % 26 + 26) % 26 + 65)
    }
    return char
  }).join('')
}

function vigenereDecrypt(text: string, key: string): string {
  if (!key || key.length === 0) return text
  const normalizedKey = key.toUpperCase().replace(/[^A-Z]/g, '')
  if (normalizedKey.length === 0) return text

  let keyIndex = 0
  return text.split('').map(char => {
    if (char.match(/[a-z]/)) {
      const shift = normalizedKey.charCodeAt(keyIndex % normalizedKey.length) - 65
      keyIndex++
      return String.fromCharCode(((char.charCodeAt(0) - 97 - shift) % 26 + 26) % 26 + 97)
    }
    if (char.match(/[A-Z]/)) {
      const shift = normalizedKey.charCodeAt(keyIndex % normalizedKey.length) - 65
      keyIndex++
      return String.fromCharCode(((char.charCodeAt(0) - 65 - shift) % 26 + 26) % 26 + 65)
    }
    return char
  }).join('')
}

function caesarBruteForce(ciphertext: string): { shift: number; text: string }[] {
  const results: { shift: number; text: string }[] = []
  for (let shift = 1; shift <= 25; shift++) {
    results.push({ shift, text: caesarDecrypt(ciphertext, shift) })
  }
  return results
}

// ===================== COPY BUTTON =====================

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const { toast } = useToast()

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      toast({ title: 'Copied to clipboard!', description: 'Text has been copied successfully.' })
      setTimeout(() => setCopied(false), 2000)
    })
  }, [text, toast])

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!text} className="h-8 gap-1.5">
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  )
}

// ===================== CAESAR CIPHER TAB =====================

function CaesarCipherTab() {
  const [inputText, setInputText] = useState('')
  const [shift, setShift] = useState(3)
  const [encryptedText, setEncryptedText] = useState('')
  const [decryptedText, setDecryptedText] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const [showBruteForce, setShowBruteForce] = useState(false)
  const { toast } = useToast()

  const handleProcess = useCallback(() => {
    if (!inputText.trim()) {
      toast({ title: 'No input text', description: 'Please enter some text to process.', variant: 'destructive' })
      return
    }
    if (mode === 'encrypt') {
      const encrypted = caesarEncrypt(inputText, shift)
      setEncryptedText(encrypted)
      const decrypted = caesarDecrypt(encrypted, shift)
      setDecryptedText(decrypted)
    } else {
      const decrypted = caesarDecrypt(inputText, shift)
      setDecryptedText(decrypted)
      const encrypted = caesarEncrypt(decrypted, shift)
      setEncryptedText(encrypted)
    }
    toast({ title: `${mode === 'encrypt' ? 'Encryption' : 'Decryption'} complete!`, description: `Using Caesar cipher with shift ${shift}.` })
  }, [inputText, shift, mode, toast])

  const handleReset = useCallback(() => {
    setInputText('')
    setEncryptedText('')
    setDecryptedText('')
    setShift(3)
    setShowBruteForce(false)
  }, [])

  const bruteForceResults = showBruteForce && encryptedText ? caesarBruteForce(encryptedText) : []

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/30">
              <Key className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Caesar Cipher</CardTitle>
              <CardDescription>Shift each letter by a fixed number of positions in the alphabet</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'encrypt' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('encrypt')}
              className="gap-2"
            >
              <Lock className="h-4 w-4" />
              Encrypt
            </Button>
            <Button
              variant={mode === 'decrypt' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('decrypt')}
              className="gap-2"
            >
              <Unlock className="h-4 w-4" />
              Decrypt
            </Button>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <Label htmlFor="caesar-input" className="text-sm font-medium">
              {mode === 'encrypt' ? 'Plain Text' : 'Cipher Text'}
            </Label>
            <Textarea
              id="caesar-input"
              placeholder={mode === 'encrypt' ? 'Enter text to encrypt...' : 'Enter cipher text to decrypt...'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="min-h-[100px] font-mono text-sm"
            />
          </div>

          {/* Shift Key */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Shift Key</Label>
              <Badge variant="secondary" className="font-mono text-base px-3 py-1">
                {shift}
              </Badge>
            </div>
            <Slider
              value={[shift]}
              onValueChange={(value) => setShift(value[0])}
              min={1}
              max={25}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>1</span>
              <span>13 (ROT13)</span>
              <span>25</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button onClick={handleProcess} className="flex-1 gap-2">
              {mode === 'encrypt' ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
            </Button>
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {(encryptedText || decryptedText) && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-emerald-200 dark:border-emerald-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  <CardTitle className="text-sm font-semibold">Encrypted Text</CardTitle>
                </div>
                <CopyButton text={encryptedText} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-3 font-mono text-sm break-all min-h-[60px]">
                {encryptedText}
              </div>
            </CardContent>
          </Card>

          <Card className="border-sky-200 dark:border-sky-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Unlock className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <CardTitle className="text-sm font-semibold">Decrypted Text</CardTitle>
                </div>
                <CopyButton text={decryptedText} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 p-3 font-mono text-sm break-all min-h-[60px]">
                {decryptedText}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Brute Force */}
      {encryptedText && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <CardTitle className="text-sm font-semibold">Brute Force Analysis</CardTitle>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowBruteForce(!showBruteForce)}
              >
                {showBruteForce ? 'Hide' : 'Show'} All 25 Shifts
              </Button>
            </div>
            <CardDescription>Try all possible shift values to find the original message</CardDescription>
          </CardHeader>
          {showBruteForce && (
            <CardContent>
              <div className="max-h-80 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                {bruteForceResults.map((result) => (
                  <div
                    key={result.shift}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-mono transition-colors ${
                      result.shift === shift
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700'
                        : 'bg-muted/50 hover:bg-muted'
                    }`}
                  >
                    <Badge variant="outline" className="w-8 justify-center shrink-0 font-mono">
                      {result.shift}
                    </Badge>
                    <ArrowRight className="h-3 w-3 text-muted-foreground shrink-0" />
                    <span className="break-all">{result.text}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          )}
        </Card>
      )}

      {/* How It Works */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">How Caesar Cipher Works</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <p>
            The Caesar Cipher is one of the oldest and simplest encryption techniques. Named after Julius Caesar,
            who used it to communicate with his generals, this cipher works by shifting each letter in the
            plaintext by a fixed number of positions down the alphabet.
          </p>
          <div className="rounded-lg bg-muted/50 p-3 space-y-1.5 font-mono text-xs">
            <p><span className="text-foreground font-semibold">Example:</span> Shift = 3</p>
            <p>A → D, B → E, C → F, ... X → A, Y → B, Z → C</p>
            <p><span className="text-foreground font-semibold">Plain:</span>  HELLO WORLD</p>
            <p><span className="text-emerald-600 dark:text-emerald-400 font-semibold">Cipher:</span> KHOOR ZRUOG</p>
          </div>
          <p>
            While simple, the Caesar Cipher demonstrates the fundamental concept of symmetric key encryption:
            the same key (shift value) is used for both encryption and decryption. It is vulnerable to
            brute-force attacks since there are only 25 possible keys.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

// ===================== VIGENÈRE CIPHER TAB =====================

function VigenereCipherTab() {
  const [inputText, setInputText] = useState('')
  const [keyword, setKeyword] = useState('')
  const [encryptedText, setEncryptedText] = useState('')
  const [decryptedText, setDecryptedText] = useState('')
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt')
  const { toast } = useToast()

  const normalizedKey = keyword.toUpperCase().replace(/[^A-Z]/g, '')

  const handleProcess = useCallback(() => {
    if (!inputText.trim()) {
      toast({ title: 'No input text', description: 'Please enter some text to process.', variant: 'destructive' })
      return
    }
    if (!normalizedKey) {
      toast({ title: 'No keyword', description: 'Please enter a keyword (letters only).', variant: 'destructive' })
      return
    }
    if (mode === 'encrypt') {
      const encrypted = vigenereEncrypt(inputText, keyword)
      setEncryptedText(encrypted)
      const decrypted = vigenereDecrypt(encrypted, keyword)
      setDecryptedText(decrypted)
    } else {
      const decrypted = vigenereDecrypt(inputText, keyword)
      setDecryptedText(decrypted)
      const encrypted = vigenereEncrypt(decrypted, keyword)
      setEncryptedText(encrypted)
    }
    toast({ title: `${mode === 'encrypt' ? 'Encryption' : 'Decryption'} complete!`, description: `Using Vigenere cipher with key "${normalizedKey}".` })
  }, [inputText, keyword, normalizedKey, mode, toast])

  const handleReset = useCallback(() => {
    setInputText('')
    setKeyword('')
    setEncryptedText('')
    setDecryptedText('')
  }, [])

  // Generate the key stream for visualization
  const keyStream = normalizedKey
    ? inputText.split('').map((char) => {
        if (char.match(/[a-zA-Z]/)) {
          return normalizedKey[0] // simplified
        }
        return ' '
      }).join('')
    : ''

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 dark:bg-violet-900/30">
              <Shield className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <CardTitle className="text-lg">Vigenere Cipher</CardTitle>
              <CardDescription>Use a keyword to create polyalphabetic substitution</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={mode === 'encrypt' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('encrypt')}
              className="gap-2"
            >
              <Lock className="h-4 w-4" />
              Encrypt
            </Button>
            <Button
              variant={mode === 'decrypt' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('decrypt')}
              className="gap-2"
            >
              <Unlock className="h-4 w-4" />
              Decrypt
            </Button>
          </div>

          {/* Input */}
          <div className="space-y-2">
            <Label htmlFor="vigenere-input" className="text-sm font-medium">
              {mode === 'encrypt' ? 'Plain Text' : 'Cipher Text'}
            </Label>
            <Textarea
              id="vigenere-input"
              placeholder={mode === 'encrypt' ? 'Enter text to encrypt...' : 'Enter cipher text to decrypt...'}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="min-h-[100px] font-mono text-sm"
            />
          </div>

          {/* Keyword */}
          <div className="space-y-2">
            <Label htmlFor="vigenere-key" className="text-sm font-medium">
              Keyword
            </Label>
            <Input
              id="vigenere-key"
              placeholder="Enter keyword (letters only)..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value.replace(/[^a-zA-Z]/g, ''))}
              className="font-mono"
            />
            {normalizedKey && (
              <p className="text-xs text-muted-foreground">
                Active key: <span className="font-mono font-semibold text-foreground">{normalizedKey}</span>
                <span className="ml-2">({normalizedKey.length} character{normalizedKey.length !== 1 ? 's' : ''})</span>
              </p>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button onClick={handleProcess} className="flex-1 gap-2" disabled={!normalizedKey}>
              {mode === 'encrypt' ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              {mode === 'encrypt' ? 'Encrypt' : 'Decrypt'}
            </Button>
            <Button variant="outline" onClick={handleReset} className="gap-2">
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {(encryptedText || decryptedText) && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-violet-200 dark:border-violet-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  <CardTitle className="text-sm font-semibold">Encrypted Text</CardTitle>
                </div>
                <CopyButton text={encryptedText} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-violet-50 dark:bg-violet-950/30 p-3 font-mono text-sm break-all min-h-[60px]">
                {encryptedText}
              </div>
            </CardContent>
          </Card>

          <Card className="border-sky-200 dark:border-sky-800">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Unlock className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <CardTitle className="text-sm font-semibold">Decrypted Text</CardTitle>
                </div>
                <CopyButton text={decryptedText} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg bg-sky-50 dark:bg-sky-950/30 p-3 font-mono text-sm break-all min-h-[60px]">
                {decryptedText}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Key Visualization */}
      {normalizedKey && inputText && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Info className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">Key Stream Visualization</CardTitle>
            </div>
            <CardDescription>See how the keyword repeats across the plaintext</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 font-mono text-sm overflow-x-auto">
              <div className="flex gap-1">
                <span className="text-muted-foreground w-16 shrink-0">Text:</span>
                <div className="flex flex-wrap gap-0.5">
                  {inputText.split('').map((char, i) => (
                    <span
                      key={i}
                      className={`inline-flex items-center justify-center w-6 h-6 rounded text-xs ${
                        char.match(/[a-zA-Z]/) ? 'bg-muted' : ''
                      }`}
                    >
                      {char}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex gap-1">
                <span className="text-muted-foreground w-16 shrink-0">Key:</span>
                <div className="flex flex-wrap gap-0.5">
                  {(() => {
                    let ki = 0
                    return inputText.split('').map((char, i) => {
                      if (char.match(/[a-zA-Z]/)) {
                        const k = normalizedKey[ki % normalizedKey.length]
                        ki++
                        return (
                          <span key={i} className="inline-flex items-center justify-center w-6 h-6 rounded text-xs bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 font-semibold">
                            {k}
                          </span>
                        )
                      }
                      return <span key={i} className="inline-flex items-center justify-center w-6 h-6 rounded text-xs" />
                    })
                  })()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* How It Works */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">How Vigenere Cipher Works</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-3">
          <p>
            The Vigenere Cipher is a polyalphabetic substitution cipher invented by Giovan Battista Bellaso
            in the 16th century. It uses a keyword to determine different shift values for each letter
            in the plaintext, making it significantly stronger than the Caesar Cipher.
          </p>
          <div className="rounded-lg bg-muted/50 p-3 space-y-1.5 font-mono text-xs">
            <p><span className="text-foreground font-semibold">Example:</span> Key = &quot;KEY&quot;</p>
            <p>K=10, E=4, Y=24 (A=0, B=1, ..., Z=25)</p>
            <p><span className="text-foreground font-semibold">Plain:</span>  HELLO</p>
            <p><span className="text-foreground font-semibold">Key:</span>    KEYKE</p>
            <p><span className="text-violet-600 dark:text-violet-400 font-semibold">Cipher:</span> RIJVS</p>
          </div>
          <p>
            Each letter of the keyword provides a different Caesar shift, cycling through the keyword
            as the plaintext is encrypted. This defeats simple frequency analysis, making the cipher
            much harder to break than a single-shift Caesar cipher.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

// ===================== LANDING PAGE =====================

function LandingPage({ onGetStarted }: { onGetStarted: () => void }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
      <header className="border-b bg-card/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">Learn Cybersecurity with Tania</h1>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex items-center justify-center">
        <div className="container mx-auto px-4 py-16 sm:py-24">
          <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
            {/* Logo */}
            <div className="mb-8 relative">
              <div className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-2xl ring-4 ring-emerald-200 dark:ring-emerald-800/50">
                <Shield className="h-14 w-14 sm:h-16 sm:w-16 text-white" />
              </div>
              {/* Decorative glow */}
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-emerald-400/20 to-teal-400/20 dark:from-emerald-400/10 dark:to-teal-400/10 blur-xl -z-10" />
            </div>

            {/* Title */}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground mb-4 leading-tight">
              Achieve Success Through Cybersecurity
            </h2>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed">
              Turn Your Dreams into Reality
            </p>

            {/* CTA Button */}
            <Button
              size="lg"
              onClick={onGetStarted}
              className="gap-2 text-base px-8 py-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-lg hover:shadow-xl transition-all"
            >
              Get Started
              <ArrowRight className="h-5 w-5" />
            </Button>

            {/* Feature Pills */}
            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-sm">
                <Lock className="h-3.5 w-3.5" />
                Encryption
              </Badge>
              <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-sm">
                <Unlock className="h-3.5 w-3.5" />
                Decryption
              </Badge>
              <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-sm">
                <Key className="h-3.5 w-3.5" />
                Caesar Cipher
              </Badge>
              <Badge variant="outline" className="gap-1.5 px-3 py-1.5 text-sm">
                <Shield className="h-3.5 w-3.5" />
                Vigenere Cipher
              </Badge>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>Basic Encryption & Decryption | Learn Cybersecurity with Tania</p>
            <p>Powered by DecodeLabs</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ===================== DASHBOARD PAGE =====================

function DashboardPage({ onOpenCipher, onBack }: { onOpenCipher: (cipher: 'caesar' | 'vigenere') => void; onBack: () => void }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-xs text-muted-foreground">Learn Cybersecurity with Tania</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                Home
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8 sm:py-12 max-w-4xl">
        {/* Section Title */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Choose Your Cipher</h2>
          <p className="text-muted-foreground">Select an encryption technique to explore and practice</p>
        </div>

        {/* Cipher Cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          {/* Caesar Cipher Card */}
          <button
            onClick={() => onOpenCipher('caesar')}
            className="group text-left w-full"
          >
            <Card className="h-full transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-emerald-400 dark:hover:border-emerald-600 border-2 cursor-pointer">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg group-hover:shadow-emerald-500/25 transition-shadow">
                    <Key className="h-7 w-7 text-white" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                </div>
                <CardTitle className="text-xl group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Caesar Cipher</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  The classic substitution cipher — shift each letter by a fixed number of positions in the alphabet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Lock className="h-3 w-3" />
                    Encrypt
                  </Badge>
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Unlock className="h-3 w-3" />
                    Decrypt
                  </Badge>
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <AlertTriangle className="h-3 w-3" />
                    Brute Force
                  </Badge>
                </div>
                <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 p-3">
                  <p className="text-xs font-mono text-emerald-700 dark:text-emerald-300">
                    <span className="font-semibold">Example:</span> Shift 3 → HELLO becomes KHOOR
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs">Beginner</Badge>
                  <span>Single key encryption</span>
                </div>
              </CardContent>
            </Card>
          </button>

          {/* Vigenere Cipher Card */}
          <button
            onClick={() => onOpenCipher('vigenere')}
            className="group text-left w-full"
          >
            <Card className="h-full transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-violet-400 dark:hover:border-violet-600 border-2 cursor-pointer">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg group-hover:shadow-violet-500/25 transition-shadow">
                    <Shield className="h-7 w-7 text-white" />
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-violet-500 group-hover:translate-x-1 transition-all" />
                </div>
                <CardTitle className="text-xl group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">Vigenere Cipher</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  A polyalphabetic cipher using a keyword — stronger than Caesar with multiple shift values
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Lock className="h-3 w-3" />
                    Encrypt
                  </Badge>
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Unlock className="h-3 w-3" />
                    Decrypt
                  </Badge>
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Info className="h-3 w-3" />
                    Key Visualization
                  </Badge>
                </div>
                <div className="rounded-lg bg-violet-50 dark:bg-violet-950/20 p-3">
                  <p className="text-xs font-mono text-violet-700 dark:text-violet-300">
                    <span className="font-semibold">Example:</span> Key &quot;KEY&quot; → HELLO becomes RIJVS
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs">Intermediate</Badge>
                  <span>Keyword-based encryption</span>
                </div>
              </CardContent>
            </Card>
          </button>
        </div>

        {/* Quick Stats */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="text-center py-4">
            <div className="flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 mb-1">
              <Lock className="h-4 w-4" />
              <span className="text-2xl font-bold">2</span>
            </div>
            <p className="text-xs text-muted-foreground">Ciphers</p>
          </Card>
          <Card className="text-center py-4">
            <div className="flex items-center justify-center gap-1.5 text-violet-600 dark:text-violet-400 mb-1">
              <Key className="h-4 w-4" />
              <span className="text-2xl font-bold">25</span>
            </div>
            <p className="text-xs text-muted-foreground">Caesar Keys</p>
          </Card>
          <Card className="text-center py-4">
            <div className="flex items-center justify-center gap-1.5 text-sky-600 dark:text-sky-400 mb-1">
              <Shield className="h-4 w-4" />
              <span className="text-2xl font-bold">Inf</span>
            </div>
            <p className="text-xs text-muted-foreground">Vigenere Keys</p>
          </Card>
          <Card className="text-center py-4">
            <div className="flex items-center justify-center gap-1.5 text-amber-600 dark:text-amber-400 mb-1">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-2xl font-bold">100%</span>
            </div>
            <p className="text-xs text-muted-foreground">Hands-on</p>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-auto">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>Basic Encryption & Decryption | Learn Cybersecurity with Tania</p>
            <p>Powered by DecodeLabs</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ===================== CIPHER PAGE =====================

function CipherPage({ cipher, onBack }: { cipher: 'caesar' | 'vigenere'; onBack: () => void }) {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-xl shadow-lg ${
                cipher === 'caesar'
                  ? 'bg-gradient-to-br from-emerald-500 to-teal-600'
                  : 'bg-gradient-to-br from-violet-500 to-purple-600'
              }`}>
                {cipher === 'caesar' ? <Key className="h-5 w-5 text-white" /> : <Shield className="h-5 w-5 text-white" />}
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  {cipher === 'caesar' ? 'Caesar Cipher' : 'Vigenere Cipher'}
                </h1>
                <p className="text-xs text-muted-foreground">Learn Cybersecurity with Tania</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2">
                <Badge variant="outline" className="gap-1.5">
                  <Lock className="h-3 w-3" />
                  Encryption
                </Badge>
                <Badge variant="outline" className="gap-1.5">
                  <Unlock className="h-3 w-3" />
                  Decryption
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                Dashboard
              </Button>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6 max-w-4xl">
        {/* Info Banner */}
        <div className={`mb-6 rounded-xl border p-4 sm:p-5 ${
          cipher === 'caesar'
            ? 'bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20'
            : 'bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20'
        }`}>
          <div className="flex gap-3">
            <div className="shrink-0 mt-0.5">
              {cipher === 'caesar'
                ? <Key className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                : <Shield className="h-5 w-5 text-violet-600 dark:text-violet-400" />
              }
            </div>
            <div className="space-y-1">
              <h2 className={`font-semibold ${
                cipher === 'caesar'
                  ? 'text-emerald-900 dark:text-emerald-100'
                  : 'text-violet-900 dark:text-violet-100'
              }`}>
                {cipher === 'caesar' ? 'Shift-Based Encryption' : 'Keyword-Based Encryption'}
              </h2>
              <p className={`text-sm ${
                cipher === 'caesar'
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-violet-700 dark:text-violet-300'
              }`}>
                {cipher === 'caesar'
                  ? 'Shift each letter by a fixed number of positions. Simple yet powerful for learning encryption fundamentals.'
                  : 'Use a keyword to create multiple shift values. Stronger than Caesar cipher with polyalphabetic substitution.'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Cipher Content */}
        {cipher === 'caesar' ? <CaesarCipherTab /> : <VigenereCipherTab />}

        {/* Security Note */}
        <div className="mt-8 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/20 p-4 sm:p-5">
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <h3 className="font-semibold text-amber-900 dark:text-amber-100 text-sm">Security Disclaimer</h3>
              <p className="text-xs text-amber-700 dark:text-amber-300">
                Caesar and Vigenere ciphers are educational tools for understanding encryption fundamentals.
                They are <strong>not secure</strong> for protecting real sensitive data. Modern encryption
                uses algorithms like AES-256, RSA, and ChaCha20. Always use industry-standard encryption
                libraries for production security.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card/50 mt-auto">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
            <p>Basic Encryption & Decryption | Learn Cybersecurity with Tania</p>
            <p>Powered by DecodeLabs</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// ===================== MAIN PAGE =====================

type PageState = 'landing' | 'dashboard' | 'caesar' | 'vigenere'

export default function Home() {
  const [page, setPage] = useState<PageState>('landing')

  if (page === 'landing') {
    return <LandingPage onGetStarted={() => setPage('dashboard')} />
  }

  if (page === 'dashboard') {
    return (
      <DashboardPage
        onOpenCipher={(cipher) => setPage(cipher)}
        onBack={() => setPage('landing')}
      />
    )
  }

  return <CipherPage cipher={page} onBack={() => setPage('dashboard')} />
}
