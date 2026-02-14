import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Check, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export default function Onboarding() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<Step>(1);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [identity, setIdentity] = useState("");
  const [orientation, setOrientation] = useState("");

  const codeRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (step === 3) {
      codeRefs.current[0]?.focus();
    }
  }, [step]);

  const handleBack = () => {
    if (step === 1) {
      setLocation("/login");
    } else {
      setStep((s) => (s - 1) as Step);
    }
  };

  const handleNext = () => {
    if (step < 8) {
      setStep((s) => (s + 1) as Step);
    }
  };

  const handleComplete = async () => {
    localStorage.setItem("prism_user_name", firstName);
    localStorage.setItem("prism_onboarding_complete", "true");
    try {
      await fetch("/api/auth/login", { credentials: "include" });
    } catch {}
    setLocation("/dashboard");
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    if (value && !/^\d$/.test(value)) return;
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    if (value && index < 5) {
      codeRefs.current[index + 1]?.focus();
    }
  };

  const handleCodeKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      codeRefs.current[index - 1]?.focus();
    }
  };

  const gradientButton = (label: string, onClick: () => void, testId: string) => (
    <div className="px-6 pb-8 pt-4">
      <button
        onClick={onClick}
        data-testid={testId}
        className="w-full py-4 rounded-full bg-gradient-to-r from-rose-500 to-pink-400 text-white font-semibold text-base cursor-pointer"
      >
        {label}
      </button>
    </div>
  );

  const backHeader = (
    <div className="px-6 pt-6 pb-2">
      <button
        onClick={handleBack}
        data-testid="button-back"
        className="flex items-center gap-1 text-sm text-rose-400 cursor-pointer bg-transparent border-none"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>
    </div>
  );

  const radioOption = (
    label: string,
    selected: boolean,
    onSelect: () => void,
    testId: string
  ) => (
    <button
      key={label}
      onClick={onSelect}
      data-testid={testId}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl border cursor-pointer text-left text-sm font-medium transition-colors ${
        selected
          ? "bg-rose-50 border-rose-300 text-rose-600"
          : "bg-white border-gray-200 text-foreground"
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
          selected ? "border-rose-500" : "border-gray-300"
        }`}
      >
        {selected && <div className="w-2.5 h-2.5 rounded-full bg-rose-500" />}
      </div>
      {label}
    </button>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-welcome-heading">
                Welcome to Prism
              </h1>
              <p className="text-muted-foreground mt-2 text-sm" data-testid="text-welcome-subtitle">
                Are you ready to get started?
              </p>
            </div>
            {gradientButton("Continue with phone", handleNext, "button-continue-phone")}
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-phone-heading">
                Enter your phone number
              </h1>
              <p className="text-rose-400 mt-2 text-sm" data-testid="text-phone-subtitle">
                We'll send you a verification code.
              </p>
              <div className="flex gap-2 mt-8 w-full max-w-sm">
                <div className="flex items-center justify-center px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-foreground font-medium min-w-[60px]">
                  +1
                </div>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone number"
                  data-testid="input-phone"
                  className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-rose-400"
                />
              </div>
            </div>
            {gradientButton("Next", handleNext, "button-next-phone")}
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-code-heading">
                Enter the code we texted you
              </h1>
              <p className="text-muted-foreground mt-2 text-sm" data-testid="text-code-subtitle">
                Enter the 6-digit code sent to your phone.
              </p>
              <div className="flex gap-3 mt-8">
                {code.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => { codeRefs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(i, e.target.value)}
                    onKeyDown={(e) => handleCodeKeyDown(i, e)}
                    data-testid={`input-code-${i}`}
                    className="w-12 h-14 text-center text-lg font-semibold bg-white border border-gray-200 rounded-xl outline-none focus:border-rose-500"
                  />
                ))}
              </div>
              <div className="mt-6 text-center">
                <span className="text-sm text-muted-foreground">Didn't receive it? </span>
                <span
                  role="button"
                  tabIndex={0}
                  className="text-sm text-rose-500 font-medium cursor-pointer inline-block"
                  data-testid="button-resend"
                  onClick={() => {
                    setCode(["", "", "", "", "", ""]);
                    toast({ title: "Code resent", description: "A new verification code has been sent to your phone." });
                    setTimeout(() => { codeRefs.current[0]?.focus(); }, 100);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setCode(["", "", "", "", "", ""]);
                      toast({ title: "Code resent", description: "A new verification code has been sent to your phone." });
                      setTimeout(() => { codeRefs.current[0]?.focus(); }, 100);
                    }
                  }}
                >
                  Resend
                </span>
              </div>
            </div>
            {gradientButton("Next", handleNext, "button-next-code")}
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-name-heading">
                What's your name?
              </h1>
              <div className="flex flex-col gap-3 mt-8 w-full max-w-sm">
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  data-testid="input-first-name"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-rose-400"
                />
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  data-testid="input-last-name"
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-rose-400"
                />
              </div>
            </div>
            {gradientButton("Next", handleNext, "button-next-name")}
          </div>
        );

      case 5:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-birthday-heading">
                When's your birthday?
              </h1>
              <div className="flex gap-3 mt-8 w-full max-w-sm">
                <select
                  value={birthMonth}
                  onChange={(e) => setBirthMonth(e.target.value)}
                  data-testid="input-birth-month"
                  className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-rose-400 appearance-none"
                >
                  <option value="">Month</option>
                  <option value="January">January</option>
                  <option value="February">February</option>
                  <option value="March">March</option>
                  <option value="April">April</option>
                  <option value="May">May</option>
                  <option value="June">June</option>
                  <option value="July">July</option>
                  <option value="August">August</option>
                  <option value="September">September</option>
                  <option value="October">October</option>
                  <option value="November">November</option>
                  <option value="December">December</option>
                </select>
                <input
                  type="number"
                  value={birthYear}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.length <= 4) setBirthYear(val);
                  }}
                  placeholder="Year"
                  min="1920"
                  max="2010"
                  data-testid="input-birth-year"
                  className="flex-1 px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-rose-400"
                />
              </div>
              {birthYear && (Number(birthYear) < 1920 || Number(birthYear) > 2010) && (
                <p className="text-xs text-rose-500 mt-2" data-testid="text-year-error">
                  Please enter a year between 1920 and 2010
                </p>
              )}
            </div>
            {gradientButton("Next", handleNext, "button-next-birthday")}
          </div>
        );

      case 6:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-identity-heading">
                How do you identify?
              </h1>
              <p className="text-rose-400 mt-1 text-sm" data-testid="text-identity-optional">
                Optional
              </p>
              <div className="flex flex-col gap-2.5 mt-8 w-full max-w-sm">
                {["Male", "Female", "Non-Binary", "Transgender", "Prefer not to say"].map(
                  (option) =>
                    radioOption(
                      option,
                      identity === option,
                      () => setIdentity(option),
                      `radio-identity-${option.toLowerCase().replace(/\s+/g, "-")}`
                    )
                )}
              </div>
            </div>
            {gradientButton("Next", handleNext, "button-next-identity")}
          </div>
        );

      case 7:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-orientation-heading">
                What is your sexual orientation?
              </h1>
              <div className="flex flex-col gap-2.5 mt-8 w-full max-w-sm">
                {["Straight", "Gay", "Lesbian", "Fluid", "Bisexual", "Asexual"].map(
                  (option) =>
                    radioOption(
                      option,
                      orientation === option,
                      () => setOrientation(option),
                      `radio-orientation-${option.toLowerCase()}`
                    )
                )}
              </div>
            </div>
            {gradientButton("Next", handleNext, "button-next-orientation")}
          </div>
        );

      case 8:
        return (
          <div className="flex flex-col min-h-screen bg-background">
            {backHeader}
            <div className="flex-1 flex flex-col items-center justify-center px-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-rose-500 to-pink-400 flex items-center justify-center mb-6">
                <Check className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-foreground" data-testid="text-complete-heading">
                You're all set.
              </h1>
              <p className="text-muted-foreground mt-2 text-sm" data-testid="text-complete-subtitle">
                Let's personalize your Prism experience.
              </p>
            </div>
            {gradientButton("Continue", handleComplete, "button-continue-complete")}
          </div>
        );
    }
  };

  return <>{renderStep()}</>;
}
