"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
     Pill, ShieldCheck, Layers, Workflow, Eye, EyeOff,
     Loader2, AlertCircle, Mail, Phone, Lock,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
     Dialog, DialogContent, DialogDescription,
     DialogHeader, DialogTitle,
} from "@/components/ui/dialog"

const HIGHLIGHTS = [
     { icon: ShieldCheck, text: "Expired medicine is blocked from sale" },
     { icon: Layers, text: "Stock tracked per batch, earliest expiry first" },
     { icon: Workflow, text: "Purchasing, receiving, sales and reports connected" },
]

// replace with backend's post /api/auth/login
const DEMO_USER = "admin"
const DEMO_PASS = "admin123"

export default function LoginPage() {
     const router = useRouter()

     const [identifier, setIdentifier] = useState("")
     const [password, setPassword] = useState("")
     const [showPassword, setShowPassword] = useState(false)
     const [keepSignedIn, setKeepSignedIn] = useState(false)

     const [loading, setLoading] = useState(false)
     const [error, setError] = useState<string | null>(null)
     const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({})

     const [contactOpen, setContactOpen] = useState(false)
     const [contactReason, setContactReason] = useState<"account" | "password">("account")

     function openContact(reason: "account" | "password") {
          setContactReason(reason)
          setContactOpen(true)
     }

     async function handleSubmit(e: React.FormEvent) {
          e.preventDefault()
          setError(null)

          const errors: { identifier?: string; password?: string } = {}
          if (!identifier.trim()) errors.identifier = "Enter your username or email."
          if (!password) errors.password = "Enter your password."
          setFieldErrors(errors)
          if (Object.keys(errors).length > 0) return

          setLoading(true)
          await new Promise((r) => setTimeout(r, 800))

          if (identifier.trim().toLowerCase() === DEMO_USER && password === DEMO_PASS) {
               router.push("/")
               return
          }

          setLoading(false)
          setError("Incorrect username or password. Please try again.")
     }

     return (
          <div className="grid min-h-screen lg:grid-cols-2">
               {/* ---------- brand panel ---------- */}
               <div className="hidden lg:flex flex-col justify-between bg-cyan-950 p-10 text-slate-50">
                    <div className="flex items-center gap-2">
                         <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                              <p>logo</p>
                         </div>
                         <div className="leading-tight">
                              <p className="font-semibold">Pharmacy Management</p>
                         </div>
                    </div>

                    <div className="space-y-8">
                         <h1 className="max-w-md text-4xl font-bold leading-tight">
                              Every medicine, batch and sale in one place.
                         </h1>
                         <ul className="space-y-4">
                              {HIGHLIGHTS.map((h) => (
                                   <li key={h.text} className="flex items-start gap-3">
                                        <h.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                                        <span className="text-sm text-slate-300">{h.text}</span>
                                   </li>
                              ))}
                         </ul>
                    </div>

                    <p className="flex items-center gap-2 text-xs text-slate-400">
                         <Lock className="h-3.5 w-3.5" />
                         Authorized pharmacy staff only. Activity is recorded in the audit log.
                    </p>
               </div>

               {/* ---------- sign-in panel ---------- */}
               <div className="flex items-center justify-center bg-background p-6 sm:p-10">
                    <div className="w-full max-w-sm space-y-6">
                         <div className="flex items-center gap-2 lg:hidden">
                              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                                   <Pill className="h-5 w-5 text-primary-foreground" />
                              </div>
                              <div className="leading-tight">
                                   <p className="font-semibold">Pharmacy Management</p>
                              </div>
                         </div>

                         <div className="space-y-1">
                              <h2 className="text-2xl font-bold tracking-tight">Sign in</h2>
                              <p className="text-sm text-muted-foreground">
                                   Use your pharmacy account to continue.
                              </p>
                         </div>

                         {error && (
                              <Alert variant="destructive">
                                   <AlertCircle className="h-4 w-4" />
                                   <AlertDescription>{error}</AlertDescription>
                              </Alert>
                         )}

                         <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                              <div className="space-y-2">
                                   <Label htmlFor="identifier">Username or email</Label>
                                   <Input
                                        id="identifier"
                                        autoComplete="username"
                                        placeholder="admin or email@gmail.com"
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        aria-invalid={!!fieldErrors.identifier}
                                        disabled={loading}
                                   />
                                   {fieldErrors.identifier && (
                                        <p className="text-xs text-destructive">{fieldErrors.identifier}</p>
                                   )}
                              </div>

                              <div className="space-y-2">
                                   <Label htmlFor="password">Password</Label>
                                   <div className="relative">
                                        <Input
                                             id="password"
                                             type={showPassword ? "text" : "password"}
                                             autoComplete="current-password"
                                             placeholder="••••••••"
                                             value={password}
                                             onChange={(e) => setPassword(e.target.value)}
                                             aria-invalid={!!fieldErrors.password}
                                             disabled={loading}
                                             className="pr-16"
                                        />
                                        <button
                                             type="button"
                                             onClick={() => setShowPassword((v) => !v)}
                                             className="absolute right-0 top-0 flex h-full items-center gap-1 px-3 text-xs font-medium text-muted-foreground hover:text-foreground"
                                             tabIndex={-1}
                                        >
                                             {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                             {showPassword ? "Hide" : "Show"}
                                        </button>
                                   </div>
                                   {fieldErrors.password && (
                                        <p className="text-xs text-destructive">{fieldErrors.password}</p>
                                   )}
                              </div>

                              <div className="flex items-center justify-between">
                                   <div className="flex items-center gap-2">
                                        <Checkbox
                                             id="keep"
                                             checked={keepSignedIn}
                                             onCheckedChange={(v) => setKeepSignedIn(v === true)}
                                             disabled={loading}
                                        />
                                        <Label htmlFor="keep" className="text-sm font-normal cursor-pointer">
                                             Keep me signed in
                                        </Label>
                                   </div>
                                   <button
                                        type="button"
                                        onClick={() => openContact("password")}
                                        className="text-sm font-medium text-primary hover:underline"
                                   >
                                        Forgot password?
                                   </button>
                              </div>

                              <Button type="submit" className="w-full" disabled={loading}>
                                   {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                   {loading ? "Signing in..." : "Sign in"}
                              </Button>
                         </form>

                         <div className="relative">
                              <div className="absolute inset-0 flex items-center">
                                   <span className="w-full border-t" />
                              </div>
                              <div className="relative flex justify-center">
                                   <span className="bg-background px-2 text-xs text-muted-foreground">
                                        No account?
                                   </span>
                              </div>
                         </div>

                         <div className="space-y-3 rounded-lg border bg-muted/40 p-4">
                              <p className="text-xs text-muted-foreground">
                                   Accounts are created by the pharmacy administrator. Self-registration is disabled to keep stock and sales access controlled.
                              </p>
                              <Button
                                   type="button"
                                   variant="outline"
                                   className="w-full"
                                   onClick={() => openContact("account")}
                              >
                                   <ShieldCheck className="mr-2 h-4 w-4" />
                                   Contact administrator
                              </Button>
                         </div>

                         <p className="text-center text-xs text-muted-foreground lg:hidden">
                              Authorized pharmacy staff only. Activity is recorded in the audit log.
                         </p>
                    </div>
               </div>

               {/* ---------- contact admin dialog ---------- */}
               <Dialog open={contactOpen} onOpenChange={setContactOpen}>
                    <DialogContent className="sm:max-w-md">
                         <DialogHeader>
                              <DialogTitle>
                                   {contactReason === "password" ? "Reset your password" : "Request an account"}
                              </DialogTitle>
                              <DialogDescription>
                                   {contactReason === "password"
                                        ? "Password resets are handled by your pharmacy administrator. Contact them with your username and they will issue a temporary password."
                                        : "Only the pharmacy administrator can create staff accounts and assign roles (Admin, Pharmacist, Cashier, Stockkeeper)."}
                              </DialogDescription>
                         </DialogHeader>

                         <div className="space-y-3 pt-2">
                              <div className="rounded-lg border p-3">
                                   <p className="text-sm font-medium">System Administrator</p>
                                   <p className="text-xs text-muted-foreground">Prime Digital Solution PLC</p>
                                   <div className="mt-3 space-y-2 text-sm">
                                        <a
                                             href="mailto:admin@pharmacy.example?subject=Pharmacy%20System%20Access%20Request"
                                             className="flex items-center gap-2 text-primary hover:underline"
                                        >
                                             <Mail className="h-4 w-4" />
                                             admin@pharmacy.example
                                        </a>
                                        <a
                                             href="tel:+251110000000"
                                             className="flex items-center gap-2 text-primary hover:underline"
                                        >
                                             <Phone className="h-4 w-4" />
                                             +251 11 000 0000
                                        </a>
                                   </div>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                   Include your full name, role and pharmacy branch. All access changes are written to the audit log.
                              </p>
                         </div>

                         <div className="pt-2">
                              <Button className="w-full" onClick={() => setContactOpen(false)}>
                                   Back to sign in
                              </Button>
                         </div>
                    </DialogContent>
               </Dialog>
          </div>
     )
}