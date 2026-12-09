import React from 'react';
import { MapPin, Phone, Mail, Clock, Building, Plus } from 'lucide-react';

export const HospitalContactAndFooter: React.FC = () => {
  return (
    <>
      <section id="contact" className="bg-white py-16 px-6 sm:px-12 border-t border-slate-100">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0c756e]">Contact Information</span>
            <h2 className="text-2xl font-black text-[#132e2b] tracking-tight">Visit CarePlus Healthcare</h2>
            <p className="text-xs text-[#4d7872] leading-relaxed">
              Conveniently located in Sector 4 with ample parking, dedicated emergency ambulance bays, and patient assistance desks.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0c756e] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#132e2b]">Hospital Campus Address:</strong>
                  <p className="text-[#4d7872]">CarePlus Multi-Specialty Hospital, Healthcare Boulevard, Sector 4, Metro City, 560001</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#0c756e] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#132e2b]">Telephone Hotlines:</strong>
                  <p className="text-[#4d7872]">Appointments: +91 80 2345 6789 · Emergency: 108</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#0c756e] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#132e2b]">Email Inquiries:</strong>
                  <p className="text-[#4d7872]">contact@careplus.com · appointments@careplus.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#0c756e] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-[#132e2b]">Operational Working Hours:</strong>
                  <p className="text-[#4d7872]">Outpatient Clinics: Mon–Sat 8:00 AM – 8:00 PM<br />Emergency & Inpatient Admissions: 24/7/365 Open</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#f8fbfb] p-6 rounded-3xl border border-[#d6ebe7] shadow-xs space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-[#0c756e]" />
                <span className="font-bold text-xs text-[#132e2b]">CarePlus Main Medical Campus</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Open 24/7</span>
            </div>

            <div className="h-56 bg-slate-200 rounded-2xl overflow-hidden relative border border-slate-300 flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-[#e8f3f1] flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-[#0c756e] text-white flex items-center justify-center mx-auto shadow-md animate-pulse">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div className="font-bold text-xs text-[#0c756e]">CarePlus Healthcare Main Center</div>
                  <div className="text-[11px] text-slate-500">Healthcare Boulevard, Sector 4 · Metro City</div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Need driving directions or ambulance dispatch?</span>
              <a
                href="tel:108"
                className="px-4 py-2 bg-[#0c756e] text-white font-bold rounded-xl text-xs hover:bg-[#095e58] transition"
              >
                Emergency Dispatch
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#0b2421] text-teal-100 py-12 px-6 sm:px-12 border-t border-[#143a35]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#1de9b6] text-[#0b2421] flex items-center justify-center font-black">
                <Plus className="w-4 h-4 stroke-[3]" />
              </div>
              <span className="font-extrabold text-base text-white">CarePlus Healthcare</span>
            </div>
            <p className="text-teal-300 leading-relaxed text-[11px]">
              Multi-specialty healthcare institution committed to delivering cutting-edge medical interventions and compassionate clinical care.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Clinical Centers</h4>
            <div className="space-y-2 text-teal-300">
              <div>Cardiology & CCU</div>
              <div>Internal Medicine</div>
              <div>Neurology Center</div>
              <div>Dermatology Clinic</div>
              <div>Automated Pathology</div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase tracking-wider text-[11px]">Accreditation & Quality</h4>
            <p className="text-teal-300 text-[11px] leading-relaxed">
              CarePlus Healthcare is certified by NABH, NABL, and ISO 9001:2015 for clinical quality, patient safety, and medical governance.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto pt-6 border-t border-[#143a35] flex flex-col sm:flex-row justify-between items-center gap-2 text-[11px] text-teal-400">
          <div>© 2026 CarePlus Healthcare Management System. All rights reserved.</div>
          <div>HIPAA & NABH Compliant · Privacy Policy · Terms of Clinical Care</div>
        </div>
      </footer>
    </>
  );
};
