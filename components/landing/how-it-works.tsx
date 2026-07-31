import { MapPin, ListFilter, PhoneCall } from "lucide-react";

const steps = [
  {
    icon: MapPin,
    title: "Bagikan lokasi kamu",
    desc: "Kami cari rumah sakit terdekat dengan kamar tersedia, diurutkan dari jarak.",
  },
  {
    icon: ListFilter,
    title: "Filter sesuai kebutuhan",
    desc: "Pilih tipe kamar, kelas BPJS/umum, lalu bandingkan beberapa RS sekaligus.",
  },
  {
    icon: PhoneCall,
    title: "Hubungi langsung",
    desc: "Tekan tombol telepon untuk konfirmasi ke RS pilihanmu — cepat tanpa muter-muter.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-12 md:py-16">
      <h2 className="text-center text-2xl font-semibold text-foreground sm:text-3xl">
        Cara kerja RanapCheck
      </h2>
      
      {/* Tambahin gap yang lebih lega di layar besar (lg:gap-12) */}
      <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3 lg:gap-12">
        {steps.map((step, i) => (
          <div key={step.title} className="flex flex-col items-start gap-3">
            
            {/* Revisi bagian Icon & Number: Nomor dibikin subtle (bg-primary/10) */}
            <div className="flex items-center gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                {i + 1}
              </div>
              <step.icon className="size-5 text-primary" />
            </div>
            
            <div>
              <h3 className="font-medium text-foreground">{step.title}</h3>
              {/* Tambahin leading-relaxed biar teks enak dibaca */}
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {step.desc}
              </p>
            </div>
            
          </div>
        ))}
      </div>
    </section>
  );
}