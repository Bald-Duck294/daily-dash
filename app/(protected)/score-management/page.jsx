/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @next/next/no-img-element */
// "use client";

// import { useState, useEffect, useRef } from "react";
// import { CleanerReviewApi } from "@/features/cleanerReview/cleanerReview.api";
// import { useRouter, useSearchParams } from "next/navigation";
// import { CompanyApi } from "@/features/companies/api/companies.api.js";
// import toast, { Toaster } from "react-hot-toast";
// import { useRequirePermission } from "@/shared/hooks/useRequirePermission";
// import { usePermissions } from "@/shared/hooks/usePermission";
// import "../../../app/globals.css";

// import {
//   Search,
//   Filter,
//   Edit2,
//   Save,
//   Building2,
//   X,
//   Eye,
//   Image as ImageIcon,
//   Shield,
//   CheckCircle,
//   Clock,
//   AlertCircle,
//   Calendar,
//   ZoomIn,
//   ZoomOut,
//   ChevronLeft,
//   ChevronRight,
//   Maximize2,
// } from "lucide-react";
// import { MODULES } from "@/shared/constants/permissions.js";
// import {
//   Select,
//   SelectTrigger,
//   SelectValue,
//   SelectContent,
//   SelectItem,
// } from "@/components/ui/select";
// const getScoreColor = (score) => {
//   if (score >= 8) return "text-green-600";
//   if (score >= 5) return "text-orange-500";
//   return "text-red-500";
// };

// const PhotoModal = ({ photos, onClose }) => {
//   const [currentIndex, setCurrentIndex] = useState(0);
//   const [zoomLevel, setZoomLevel] = useState(1);
//   const [isDragging, setIsDragging] = useState(false);
//   const [position, setPosition] = useState({ x: 0, y: 0 });
//   const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
//   const [touchStart, setTouchStart] = useState(null);
//   const [touchEnd, setTouchEnd] = useState(null);

//   // Minimum swipe distance (in px)

//   useEffect(() => {
//     setCurrentIndex(0);
//     setZoomLevel(1);
//     setPosition({ x: 0, y: 0 });
//   }, [photos]);

//   const minSwipeDistance = 50;

//   if (
//     !photos ||
//     ((!photos.before || photos.before.length === 0) &&
//       (!photos.after || photos.after.length === 0))
//   ) {
//     return null;
//   }

//   // Combine all photos with labels
//   const allPhotos = [
//     ...(photos.before || []).map((url) => ({
//       url,
//       label: "Before",
//       color: "blue",
//     })),
//     ...(photos.after || []).map((url) => ({
//       url,
//       label: "After",
//       color: "green",
//     })),
//   ];

//   const currentPhoto = allPhotos[currentIndex];

//   // Navigation handlers
//   const goToNext = () => {
//     if (currentIndex < allPhotos.length - 1) {
//       setCurrentIndex(currentIndex + 1);
//       resetZoom();
//     }
//   };

//   const goToPrevious = () => {
//     if (currentIndex > 0) {
//       setCurrentIndex(currentIndex - 1);
//       resetZoom();
//     }
//   };

//   // Touch handlers for swipe gestures
//   const onTouchStart = (e) => {
//     if (zoomLevel === 1) {
//       // Only allow swipe when not zoomed
//       setTouchEnd(null);
//       setTouchStart(e.targetTouches[0].clientX);
//     }
//   };

//   const onTouchMove = (e) => {
//     if (zoomLevel === 1) {
//       setTouchEnd(e.targetTouches[0].clientX);
//     }
//   };

//   const onTouchEnd = () => {
//     if (!touchStart || !touchEnd || zoomLevel > 1) return;

//     const distance = touchStart - touchEnd;
//     const isLeftSwipe = distance > minSwipeDistance;
//     const isRightSwipe = distance < -minSwipeDistance;

//     if (isLeftSwipe) {
//       goToNext();
//     } else if (isRightSwipe) {
//       goToPrevious();
//     }
//   };

//   // Zoom handlers
//   const handleZoomIn = () => {
//     setZoomLevel((prev) => Math.min(prev + 0.5, 3));
//   };

//   const handleZoomOut = () => {
//     if (zoomLevel > 1) {
//       setZoomLevel((prev) => Math.max(prev - 0.5, 1));
//     } else {
//       resetZoom();
//     }
//   };

//   const resetZoom = () => {
//     setZoomLevel(1);
//     setPosition({ x: 0, y: 0 });
//   };

//   // Mouse drag handlers for panning
//   const handleMouseDown = (e) => {
//     if (zoomLevel > 1) {
//       setIsDragging(true);
//       setDragStart({
//         x: e.clientX - position.x,
//         y: e.clientY - position.y,
//       });
//     }
//   };

//   const handleMouseMove = (e) => {
//     if (isDragging && zoomLevel > 1) {
//       setPosition({
//         x: e.clientX - dragStart.x,
//         y: e.clientY - dragStart.y,
//       });
//     }
//   };

//   const handleMouseUp = () => {
//     setIsDragging(false);
//   };

//   // Keyboard navigation
//   const handleKeyDown = (e) => {
//     switch (e.key) {
//       case "ArrowLeft":
//         goToPrevious();
//         break;
//       case "ArrowRight":
//         goToNext();
//         break;
//       case "+":
//       case "=":
//         handleZoomIn();
//         break;
//       case "-":
//       case "_":
//         handleZoomOut();
//         break;
//       case "Escape":
//         onClose();
//         break;
//       default:
//         break;
//     }
//   };

//   // Wheel zoom
//   const handleWheel = (e) => {
//     e.preventDefault();
//     if (e.deltaY < 0) {
//       handleZoomIn();
//     } else {
//       handleZoomOut();
//     }
//   };

//   return (
//     <div
//       className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50"
//       onClick={(e) => {
//         if (e.target === e.currentTarget) onClose();
//       }}
//       onKeyDown={handleKeyDown}
//       tabIndex={0}
//     >
//       {/* Close Button */}
//       <button
//         onClick={onClose}
//         className="absolute cursor-pointer top-4 right-4 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-2 shadow-lg z-20 transition-all hover:scale-110"
//         title="Close (Esc)"
//       >
//         <X size={24} />
//       </button>

//       {/* Image Counter */}
//       <div className="absolute top-4 left-4 text-white bg-black bg-opacity-50 px-4 py-2 rounded-full text-sm font-medium z-20">
//         {currentIndex + 1} / {allPhotos.length}
//       </div>

//       {/* Main Image Container with Touch Support */}
//       <div
//         className="relative w-full h-full flex items-center justify-center overflow-hidden pb-24"
//         onMouseDown={handleMouseDown}
//         onMouseMove={handleMouseMove}
//         onMouseUp={handleMouseUp}
//         onMouseLeave={handleMouseUp}
//         onWheel={handleWheel}
//         onTouchStart={onTouchStart}
//         onTouchMove={onTouchMove}
//         onTouchEnd={onTouchEnd}
//         style={{
//           cursor:
//             zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "default",
//         }}
//       >
//         <img
//           src={currentPhoto.url}
//           alt={`${currentPhoto.label} ${currentIndex + 1}`}
//           className="max-w-full max-h-full object-contain select-none transition-transform duration-200"
//           style={{
//             transform: `scale(${zoomLevel}) translate(${position.x / zoomLevel}px, ${position.y / zoomLevel}px)`,
//             transformOrigin: "center center",
//           }}
//           onError={(e) => {
//             e.target.src =
//               'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="white"%3EImage not found%3C/text%3E%3C/svg%3E';
//           }}
//           draggable={false}
//         />

//         {/* Image Label Badge */}
//         <div
//           className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-full text-white font-semibold text-lg shadow-lg ${currentPhoto.color === "blue" ? "bg-blue-500" : "bg-green-500"
//             }`}
//         >
//           {currentPhoto.label}
//         </div>
//       </div>

//       {/* Navigation Buttons - Hidden on Mobile/Touch Devices */}
//       {currentIndex > 0 && (
//         <button
//           onClick={goToPrevious}
//           className="absolute cursor-pointer left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-3 shadow-lg transition-all hover:scale-110 z-20 hidden md:block"
//           title="Previous (←)"
//         >
//           <ChevronLeft size={32} />
//         </button>
//       )}

//       {currentIndex < allPhotos.length - 1 && (
//         <button
//           onClick={goToNext}
//           className="absolute cursor-pointer right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-3 shadow-lg transition-all hover:scale-110 z-20 hidden md:block"
//           title="Next (→)"
//         >
//           <ChevronRight size={32} />
//         </button>
//       )}

//       {/* Zoom Controls - Top Right Position to Avoid Overlap */}
//       <div className="absolute right-4 top-20 flex flex-col items-center gap-3 bg-black bg-opacity-50 rounded-full px-3 py-4 z-20">
//         <button
//           onClick={handleZoomIn}
//           disabled={zoomLevel >= 3}
//           className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
//           title="Zoom In (+)"
//         >
//           <ZoomIn size={22} />
//         </button>

//         <span className="text-white font-medium text-sm py-1">
//           {Math.round(zoomLevel * 100)}%
//         </span>

//         <button
//           onClick={handleZoomOut}
//           disabled={zoomLevel <= 1}
//           className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
//           title="Zoom Out (-)"
//         >
//           <ZoomOut size={22} />
//         </button>

//         <div className="w-6 h-px bg-gray-600 my-1"></div>

//         <button
//           onClick={resetZoom}
//           disabled={zoomLevel === 1}
//           className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
//           title="Reset Zoom"
//         >
//           <Maximize2 size={20} />
//         </button>
//       </div>

//       {/* Swipe Indicator for Mobile - Optional */}
//       <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-white text-xs bg-black bg-opacity-50 px-3 py-1 rounded-full md:hidden">
//         Swipe left/right to navigate
//       </div>

//       {/* Thumbnail Strip - Compact Single Row at Bottom */}
//       <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-black bg-opacity-60 rounded-lg p-2 max-w-[95vw] overflow-x-auto z-20 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
//         {allPhotos.map((photo, idx) => (
//           <button
//             key={idx}
//             onClick={() => {
//               setCurrentIndex(idx);
//               resetZoom();
//             }}
//             className={`relative cursor-pointer flex-shrink-0 w-14 h-14 rounded overflow-hidden border-2 transition-all ${idx === currentIndex
//               ? photo.color === "blue"
//                 ? "border-blue-500 ring-2 ring-blue-400"
//                 : "border-green-500 ring-2 ring-green-400"
//               : "border-gray-600 hover:border-gray-400"
//               }`}
//           >
//             <img
//               src={photo.url}
//               alt={`Thumbnail ${idx + 1}`}
//               className="w-full h-full object-cover"
//               onError={(e) => (e.target.style.display = "none")}
//             />
//             <span
//               className={`absolute top-0.5 left-0.5 ${photo.color === "blue" ? "bg-blue-500" : "bg-green-500"
//                 } text-white px-1.5 py-0.5 text-[10px] font-bold rounded`}
//             >
//               {photo.label[0]}
//             </span>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// };

// const EditableScoreCell = ({
//   review,
//   onSave,
//   autoEdit = false,
//   isOngoing = false,
//   canEdit = true,
// }) => {
//   const [isEditing, setIsEditing] = useState(false);
//   const [score, setScore] = useState(review.score || 0);
//   const [isSaving, setIsSaving] = useState(false);

//   // ✅ Auto-open edit mode if autoEdit is true
//   useEffect(() => {
//     if (autoEdit && review.status === "completed" && canEdit) {
//       setIsEditing(true);
//     }
//   }, [autoEdit, review.status, canEdit]);

//   const handleSave = async () => {
//     if (score < 0 || score > 10) {
//       toast.error("Score must be between 0 and 10");
//       return;
//     }

//     setIsSaving(true);
//     const result = await CleanerReviewApi.updateReviewScore(review.id, score);

//     if (result.success) {
//       toast.success("Score updated successfully!");
//       onSave(review.id, score);
//       setIsEditing(false);
//     } else {
//       toast.error(result.error || "Failed to update score");
//     }
//     setIsSaving(false);
//   };

//   const handleCancel = () => {
//     setScore(review.score || 0);
//     setIsEditing(false);
//   };

//   // ✅ Handle edit click with permission check
//   const handleEditClick = () => {
//     if (!canEdit) {
//       toast.error("You don't have permission to edit scores");
//       return;
//     }
//     if (isOngoing) {
//       toast.error(
//         `Cannot edit ongoing review for ${review.cleaner_user?.name || "cleaner"}. Please wait until it's completed.`,
//       );
//       return;
//     }
//     setIsEditing(true);
//   };

//   if (isEditing) {
//     return (
//       <div className="flex items-center gap-2">
//         <input
//           type="number"
//           min="0"
//           max="10"
//           step="0.1"
//           value={score}
//           onChange={(e) => setScore(parseFloat(e.target.value))}
//           className="w-16 px-2 py-1 border border-slate-300 rounded text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
//           autoFocus
//         />
//         <button
//           onClick={handleSave}
//           disabled={isSaving}
//           className="cursor-pointer p-1 text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
//           title="Save"
//         >
//           <Save size={16} />
//         </button>
//         <button
//           onClick={handleCancel}
//           disabled={isSaving}
//           className="cursor-pointer p-1 text-red-600 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
//           title="Cancel"
//         >
//           <X size={16} />
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="flex items-center gap-2">
//       <span className={`font-semibold ${getScoreColor(review.score)}`}>
//         {review.score?.toFixed(1) || "N/A"}
//       </span>
//       <button
//         onClick={handleEditClick}
//         className={`cursor-pointer p-1 rounded transition-colors ${!canEdit || isOngoing
//           ? "text-slate-300 cursor-not-allowed"
//           : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
//           }`}
//         title={
//           !canEdit
//             ? "No permission to edit"
//             : isOngoing
//               ? "Review in progress"
//               : "Edit Score"
//         }
//         disabled={!canEdit || isOngoing}
//       >
//         <Edit2 size={14} />
//       </button>
//     </div>
//   );
// };

// const EmptyState = ({ message = "No reviews found" }) => (
//   <div
//     className="flex flex-col items-center justify-center py-16 text-center"
//     style={{ color: "var(--muted-foreground)" }}
//   >
//     <Shield size={40} className="mb-3 opacity-60" />
//     <p className="text-sm font-medium">{message}</p>
//     <p className="text-xs mt-1 opacity-80">
//       Try adjusting filters or selecting a different company/date
//     </p>
//   </div>
// );
// export default function ScoreManagement() {
//   useRequirePermission({
//     module: MODULES.SCORES,
//     action: "view",
//   });
//   const [photoStartIndex, setPhotoStartIndex] = useState(0);
//   const { canUpdate } = usePermissions();
//   const canEditScores = canUpdate(MODULES.SCORE_MANAGEMENT);

//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const reviewRefs = useRef({});
//   const hasHandledNotification = useRef(false);

//   const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
//   const [selectedPhotos, setSelectedPhotos] = useState(null);

//   /* ================= State ================= */

//   const [reviews, setReviews] = useState([]);
//   const [filteredReviews, setFilteredReviews] = useState([]);
//   const [isLoading, setIsLoading] = useState(false);

//   const [companies, setCompanies] = useState([]);
//   const [loadingCompanies, setLoadingCompanies] = useState(true); // ✅ FIXED

//   const [companyFilter, setCompanyFilter] = useState("");
//   const [dateFilter, setDateFilter] = useState(
//     new Date().toISOString().split("T")[0],
//   );

//   const [searchTerm, setSearchTerm] = useState("");
//   const [statusFilter, setStatusFilter] = useState("all");
//   const [modifiedFilter, setModifiedFilter] = useState("all");
//   const [scoreFilter, setScoreFilter] = useState("all");

//   /* ================= Fetch Companies (FIXED) ================= */

//   useEffect(() => {
//     fetchCompanies();
//   }, []);

//   const fetchCompanies = async () => {
//     setLoadingCompanies(true);

//     try {
//       const res = await CompanyApi.getAllCompanies();

//       // ✅ API returns RAW ARRAY
//       if (Array.isArray(res?.data)) {
//         setCompanies(res?.data);
//       } else {
//         console.error("❌ Unexpected companies response:", res?.data);
//         setCompanies([]);
//       }
//     } catch (error) {
//       console.error("❌ Failed to fetch companies:", error);
//       toast.error("Failed to load companies");
//       setCompanies([]);
//     } finally {
//       setLoadingCompanies(false); // ✅ REQUIRED
//     }
//   };

//   /* ================= Fetch Reviews ================= */

//   useEffect(() => {
//     if (companyFilter) fetchReviews();
//   }, [companyFilter, dateFilter]);

//   const fetchReviews = async () => {
//     if (!companyFilter) return;

//     setIsLoading(true);

//     try {
//       const response = await CleanerReviewApi.getAllCleanerReviews(
//         { date: dateFilter },
//         companyFilter,
//       );

//       if (!response.success || !Array.isArray(response.data)) {
//         toast.error("Failed to load reviews");
//         setReviews([]);
//         return;
//       }

//       const normalized = response.data.map((r) => ({
//         ...r,
//         photos: {
//           before: r.before_photo || [],
//           after: r.after_photo || [],
//         },
//       }));

//       setReviews(normalized);
//     } catch (error) {
//       console.error("Fetch reviews error:", error);
//       toast.error("Something went wrong while loading reviews");
//       setReviews([]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   /* ================= Filter Reviews ================= */

//   useEffect(() => {
//     let filtered = [...reviews];

//     if (searchTerm) {
//       filtered = filtered.filter(
//         (r) =>
//           r.cleaner_user?.name
//             ?.toLowerCase()
//             .includes(searchTerm.toLowerCase()) ||
//           r.location?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
//       );
//     }

//     if (statusFilter !== "all") {
//       filtered = filtered.filter((r) => r.status === statusFilter);
//     }

//     if (modifiedFilter === "modified") {
//       filtered = filtered.filter((r) => r.is_modified);
//     } else if (modifiedFilter === "unmodified") {
//       filtered = filtered.filter((r) => !r.is_modified);
//     }

//     if (scoreFilter === "high") {
//       filtered = filtered.filter(
//         (r) => typeof r.score === "number" && r.score >= 8,
//       );
//     } else if (scoreFilter === "medium") {
//       filtered = filtered.filter(
//         (r) => typeof r.score === "number" && r.score >= 5 && r.score <= 7,
//       );
//     } else if (scoreFilter === "low") {
//       filtered = filtered.filter(
//         (r) => typeof r.score === "number" && r.score < 5,
//       );
//     }

//     setFilteredReviews(filtered);
//   }, [reviews, searchTerm, statusFilter, modifiedFilter, scoreFilter]);

//   /* ================= UI ================= */

//   const openPhotoModal = (photos, index = 0) => {
//     if (!photos) return;
//     setSelectedPhotos(photos);
//     setPhotoStartIndex(index);
//     setIsPhotoModalOpen(true);
//   };

//   const PhotoPreviewCell = ({ photos, onOpen, onOpenAt }) => {
//     if (!photos) return "—";

//     const before = photos.before || [];
//     const after = photos.after || [];

//     const previews = [
//       ...before.slice(0, 1).map((url, i) => ({ url, index: i })),
//       ...after.slice(0, 1).map((url, i) => ({
//         url,
//         index: before.length + i,
//       })),
//     ];

//     if (previews.length === 0) return "—";

//     return (
//       <div className="flex justify-center gap-2">
//         {previews.map((img, i) => (
//           <button
//             key={i}
//             onClick={() => onOpenAt(img.index)}
//             className="relative w-10 h-10 rounded border overflow-hidden"
//           >
//             <img src={img.url} alt="Review preview" className="w-full h-full object-cover" />
//           </button>
//         ))}
//       </div>
//     );
//   };
//   return (
//     <>
//       <Toaster position="top-center" />

//       <div
//         className="min-h-screen p-6"
//         style={{ background: "var(--background)", color: "var(--foreground)" }}
//       >
//         <div className="max-w-7xl mx-auto space-y-6">
//           {/* Header */}
//           <div className="flex items-center gap-3">
//             <Shield className="w-8 h-8" style={{ color: "var(--primary)" }} />
//             <h1 className="text-2xl font-bold">Score Management</h1>
//           </div>

//           {/* Filters Card */}
//           <div
//             className="rounded-xl border p-4 space-y-4"
//             style={{
//               background: "var(--surface)",
//               borderColor: "var(--border)",
//             }}
//           >
//             {/* Search */}
//             <div className="relative">
//               <Search
//                 size={18}
//                 className="absolute left-3 top-1/2 -translate-y-1/2"
//                 style={{ color: "var(--muted-foreground)" }}
//               />
//               <input
//                 placeholder="Search by cleaner name or location..."
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none"
//                 style={{
//                   background: "var(--report-input-bg)",
//                   color: "var(--report-input-text)",
//                   borderColor: "var(--report-input-border)",
//                 }}
//               />
//             </div>

//             {/* Company + Date */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {/* Company */}
//               <div>
//                 <label
//                   className="text-xs font-medium mb-1 flex gap-1"
//                   style={{ color: "var(--muted-foreground)" }}
//                 >
//                   <Building2 size={14} /> Company
//                 </label>

//                 <Select value={companyFilter} onValueChange={setCompanyFilter}>
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select company" />
//                   </SelectTrigger>

//                   <SelectContent>
//                     {companies.map((company) => (
//                       <SelectItem key={company.id} value={company.id}>
//                         {company.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>

//               {/* Date */}
//               <div>
//                 <label
//                   className="text-xs font-medium mb-1 block"
//                   style={{ color: "var(--muted-foreground)" }}
//                 >
//                   Date
//                 </label>

//                 <div className="relative">
//                   <Calendar
//                     size={16}
//                     className="absolute left-3 top-1/2 -translate-y-1/2"
//                     style={{ color: "var(--muted-foreground)" }}
//                   />
//                   <input
//                     type="date"
//                     value={dateFilter}
//                     onChange={(e) => setDateFilter(e.target.value)}
//                     className="w-full pl-10 pr-3 py-2 rounded-lg border"
//                     style={{
//                       background: "var(--report-input-bg)",
//                       color: "var(--report-input-text)",
//                       borderColor: "var(--report-input-border)",
//                     }}
//                   />
//                 </div>
//               </div>
//             </div>

//             {/* Status / Scores / Range + Reset */}
//             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-center">
//               {/* Status */}
//               <Select value={statusFilter} onValueChange={setStatusFilter}>
//                 <SelectTrigger>
//                   <SelectValue placeholder="All Status" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Status</SelectItem>
//                   <SelectItem value="completed">Completed</SelectItem>
//                   <SelectItem value="ongoing">Ongoing</SelectItem>
//                 </SelectContent>
//               </Select>

//               {/* Modified */}
//               <Select value={modifiedFilter} onValueChange={setModifiedFilter}>
//                 <SelectTrigger>
//                   <SelectValue placeholder="All Reviews" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">All Reviews</SelectItem>
//                   <SelectItem value="modified">Modified Only</SelectItem>
//                   <SelectItem value="unmodified">Original Only</SelectItem>
//                 </SelectContent>
//               </Select>

//               {/* Score Range */}
//               <Select value={scoreFilter} onValueChange={setScoreFilter}>
//                 <SelectTrigger>
//                   <SelectValue placeholder="Scores Range" />
//                 </SelectTrigger>
//                 <SelectContent>
//                   <SelectItem value="all">Scores Range</SelectItem>
//                   <SelectItem value="high">High (8–10)</SelectItem>
//                   <SelectItem value="medium">Medium (5–7)</SelectItem>
//                   <SelectItem value="low">Low (0–4)</SelectItem>
//                 </SelectContent>
//               </Select>

//               {/* Reset */}
//               <button
//                 className="px-4 py-2 rounded-lg"
//                 style={{ background: "var(--muted)", color: "var(--foreground)" }}
//                 onClick={() => {
//                   setCompanyFilter("");
//                   setDateFilter("");
//                   setStatusFilter("all");
//                   setModifiedFilter("all");
//                   setScoreFilter("all");
//                   setSearchTerm("");
//                 }}
//               >
//                 Reset Filters
//               </button>
//             </div>
//           </div>

//           {/* Table */}
//           <div
//             className="hidden md:block rounded-xl border overflow-hidden"
//             style={{
//               background: "var(--surface)",
//               borderColor: "var(--border)",
//             }}
//           >
//             <div className="overflow-x-auto">
//               <table className="w-full text-sm min-w-[900px]">
//                 <thead
//                   style={{
//                     background: "var(--muted)",
//                     color: "var(--muted-foreground)",
//                   }}
//                 >
//                   <tr>
//                     <th className="px-4 py-3 text-left">CLEANER</th>
//                     <th className="px-4 py-3 text-left">LOCATION</th>
//                     <th className="px-4 py-3 text-center">PHOTOS</th>
//                     <th className="px-4 py-3 text-center">SCORE</th>
//                     <th className="px-4 py-3 text-center">STATUS</th>
//                     <th className="px-4 py-3 text-center">MODIFIED</th>
//                     <th className="px-4 py-3 text-left">DATE/TIME</th>
//                   </tr>
//                 </thead>

//                 <tbody>
//                   {filteredReviews.length === 0 ? (
//                     <tr>
//                       <td colSpan={7}>
//                         <EmptyState message="No reviews found for the selected filters" />
//                       </td>
//                     </tr>
//                   ) : (filteredReviews.map((review) => (
//                     <tr key={review.id} className="border-t">
//                       {/* CLEANER */}
//                       <td className="px-4 py-4 font-medium">
//                         {review.cleaner_user?.name || "—"}
//                       </td>

//                       {/* LOCATION */}
//                       <td className="px-4 py-4">
//                         {review.location?.name || "—"}
//                       </td>

//                       {/* PHOTOS */}
//                       <td className="px-4 py-4 text-center">
//                         <PhotoPreviewCell
//                           photos={review.photos}
//                           onOpenAt={(idx) => openPhotoModal(review.photos, idx)}
//                         />
//                       </td>

//                       {/* SCORE (EditableScoreCell) */}
//                       <td className="px-4 py-4 text-center">
//                         <EditableScoreCell
//                           review={review}
//                           canEdit={canEditScores}
//                           isOngoing={review.status !== "completed"}
//                           onSave={(id, newScore) => {
//                             setReviews((prev) =>
//                               prev.map((r) =>
//                                 r.id === id
//                                   ? { ...r, score: newScore, is_modified: true }
//                                   : r,
//                               ),
//                             );
//                           }}
//                         />
//                       </td>

//                       {/* STATUS */}
//                       <td className="px-4 py-4 text-center">
//                         {review.status === "completed" ? (
//                           <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-green-700 bg-green-100">
//                             <CheckCircle size={14} /> completed
//                           </span>
//                         ) : (
//                           <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-yellow-700 bg-yellow-100">
//                             <Clock size={14} /> ongoing
//                           </span>
//                         )}
//                       </td>

//                       {/* MODIFIED */}
//                       <td className="px-4 py-3">
//                         <div className="flex justify-center">
//                           {!review.is_modified ? (
//                             <AlertCircle
//                               size={18}
//                               className="text-orange-500"
//                               title="Original Score"
//                             />
//                           ) : (
//                             <CheckCircle
//                               size={18}
//                               className="text-green-500"
//                               title="Modified"
//                             />
//                           )}
//                         </div>
//                       </td>

//                       {/* DATE */}
//                       <td className="px-4 py-4">
//                         {new Date(review.created_at).toLocaleString()}
//                       </td>
//                     </tr>
//                   )))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//         {/* Mobile Cards */}
//         <div className="space-y-4 md:hidden">
//           {filteredReviews.length === 0 ? (
//             <EmptyState message="No reviews available" />
//           ) : (
//             filteredReviews.map((review) => (
//               <div
//                 key={review.id}
//                 className="rounded-xl border p-4 space-y-3"
//                 style={{
//                   background: "var(--surface)",
//                   borderColor: "var(--border)",
//                 }}
//               >
//                 <div className="flex justify-between items-start">
//                   <div>
//                     <p className="text-sm font-semibold">
//                       {review.cleaner_user?.name || "—"}
//                     </p>
//                     <p className="text-xs text-muted-foreground">
//                       {review.location?.name || "—"}
//                     </p>
//                   </div>

//                   <span
//                     className="text-xs px-2 py-1 rounded-full"
//                     style={{
//                       background:
//                         review.status === "completed"
//                           ? "rgba(34,197,94,.15)"
//                           : "rgba(234,179,8,.15)",
//                       color:
//                         review.status === "completed"
//                           ? "#16a34a"
//                           : "#ca8a04",
//                     }}
//                   >
//                     {review.status}
//                   </span>
//                 </div>

//                 {/* Score */}
//                 <div className="flex justify-between items-center">
//                   <span className="text-xs text-muted-foreground">Score</span>
//                   <EditableScoreCell
//                     review={review}
//                     canEdit={canEditScores}
//                     isOngoing={review.status !== "completed"}
//                     onSave={(id, newScore) => {
//                       setReviews((prev) =>
//                         prev.map((r) =>
//                           r.id === id
//                             ? { ...r, score: newScore, is_modified: true }
//                             : r,
//                         ),
//                       );
//                     }}
//                   />
//                 </div>

//                 {/* Photos */}
//                 <PhotoPreviewCell
//                   photos={review.photos}
//                   onOpenAt={(idx) => openPhotoModal(review.photos, idx)}
//                 />

//                 {/* Meta */}
//                 <div className="flex justify-between text-xs text-muted-foreground">
//                   <span>
//                     {review.is_modified ? "Modified" : "Original"}
//                   </span>
//                   <span>
//                     {new Date(review.created_at).toLocaleString()}
//                   </span>
//                 </div>
//               </div>
//             )))}
//         </div>

//       </div>

//       {isPhotoModalOpen && selectedPhotos && (
//         <PhotoModal
//           photos={selectedPhotos}
//           onClose={() => {
//             setIsPhotoModalOpen(false);
//             setSelectedPhotos(null);
//           }}
//         />
//       )}
//     </>
//   );
// }

"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import toast, { Toaster } from "react-hot-toast";
import { useRequirePermission } from "@/shared/hooks/useRequirePermission";
import { usePermissions } from "@/shared/hooks/usePermission";
import { downloadSingleImage } from "@/shared/utils/downloadImages";
import "../../../app/globals.css";

// ✅ Import the TanStack Query hooks
import { useQueryClient } from "@tanstack/react-query";
import { useCompanies } from "@/features/companies/queries/companies.queries.js";
import { useGetAllLocations } from "@/features/locations/locations.queries.js";
import {
  useAllCleanerReviews,
  useUpdateReviewScore,
} from "@/features/cleanerReview/cleanerReview.queries.js"; // Adjust path as needed
import {
  useCompanySlaConfig,
  useWashroomSlaConfig,
} from "@/features/companies/queries/sla.queries.js";

import {
  Search,
  Edit2,
  Save,
  Building2,
  X,
  Shield,
  CheckCircle,
  Clock,
  AlertCircle,
  Calendar,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  RefreshCw,
  Check,
  ChevronDown,
  Download,
  Scan,
  Eye,
  MapPin,
  User,
} from "lucide-react";
import { MODULES } from "@/shared/constants/permissions.js";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const getScoreColor = (score) => {
  if (score >= 8) return "text-green-600";
  if (score >= 5) return "text-orange-500";
  return "text-red-500";
};

const ROBOFLOW_PALETTE = [
  { stroke: "#22c55e", fill: "rgba(34, 197, 94, 0.22)" },
  { stroke: "#f97316", fill: "rgba(249, 115, 22, 0.22)" },
  { stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.22)" },
  { stroke: "#3b82f6", fill: "rgba(59, 130, 246, 0.22)" },
  { stroke: "#a855f7", fill: "rgba(168, 85, 247, 0.22)" },
  { stroke: "#06b6d4", fill: "rgba(6, 182, 212, 0.22)" },
  { stroke: "#eab308", fill: "rgba(234, 179, 8, 0.22)" },
  { stroke: "#ec4899", fill: "rgba(236, 72, 153, 0.22)" },
  { stroke: "#14b8a6", fill: "rgba(20, 184, 166, 0.22)" },
  { stroke: "#f43f5e", fill: "rgba(244, 63, 94, 0.22)" },
  { stroke: "#8b5cf6", fill: "rgba(139, 92, 246, 0.22)" },
  { stroke: "#84cc16", fill: "rgba(132, 204, 22, 0.22)" },
];

const parseBoundingBox = (bboxStr) => {
  if (!bboxStr || typeof bboxStr !== "string") return null;
  const parts = bboxStr.split(",").map((n) => Number(n.trim()));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n))) return null;
  // Coordinate order from AI backend is [ymin, xmin, ymax, xmax]
  const [ymin, xmin, ymax, xmax] = parts;
  return {
    x1: xmin,
    y1: ymin,
    x2: xmax,
    y2: ymax,
    w: Math.max(1, xmax - xmin),
    h: Math.max(1, ymax - ymin),
  };
};

// API returns polygon vertices as [y, x] pairs; convert to [x, y]
const parsePolygonPoints = (polygon) => {
  if (!Array.isArray(polygon) || polygon.length < 3) return null;
  const pts = polygon
    .filter(
      (pt) =>
        Array.isArray(pt) &&
        pt.length >= 2 &&
        !Number.isNaN(Number(pt[0])) &&
        !Number.isNaN(Number(pt[1])),
    )
    .map((pt) => [Number(pt[1]), Number(pt[0])]);
  return pts.length >= 3 ? pts : null;
};

const PhotoModal = ({
  photos,
  initialIndex = 0,
  washroomName = null,
  score = null,
  onClose,
}) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex || 0);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [imgNaturalDims, setImgNaturalDims] = useState(null);
  const [hoveredClassKey, setHoveredClassKey] = useState(null);

  // 1. Create a reference for the modal wrapper
  const modalRef = useRef(null);

  useEffect(() => {
    setCurrentIndex(initialIndex || 0);
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
    setImgNaturalDims(null);
    setHoveredClassKey(null);

    // 2. Automatically focus the modal when it opens so keydowns register instantly
    if (modalRef.current) {
      modalRef.current.focus();
    }
  }, [photos, initialIndex]);

  useEffect(() => {
    setImgNaturalDims(null);
    setHoveredClassKey(null);
  }, [currentIndex]);

  const minSwipeDistance = 50;

  if (
    !photos ||
    ((!photos.before || photos.before.length === 0) &&
      (!photos.after || photos.after.length === 0))
  ) {
    return null;
  }

  const allPhotos = [
    ...(photos.before || []).map((url) => ({
      url,
      label: "Before",
      color: "blue",
      detections: [],
    })),
    ...(photos.after || []).map((url, idx) => {
      const scoreEntry = (photos.imageScores || []).find(
        (s) => s?.url === url || s?.index === idx,
      );
      const aiImg =
        (scoreEntry?.filename &&
          (photos.aiImages || []).find((a) => a?.filename === scoreEntry.filename)) ||
        (photos.aiImages || [])[idx] ||
        null;
      return {
        url,
        label: "After",
        color: "green",
        detections: Array.isArray(aiImg?.detections) ? aiImg.detections : [],
        imageWidth: aiImg?.image_width || null,
        imageHeight: aiImg?.image_height || null,
      };
    }),
  ];

  const currentPhoto = allPhotos[currentIndex] || allPhotos[0];
  const hasDetections =
    currentPhoto?.label === "After" &&
    Array.isArray(currentPhoto?.detections) &&
    currentPhoto.detections.length > 0;

  const { viewW, viewH } = (() => {
    let maxX = 0;
    let maxY = 0;
    for (const d of currentPhoto?.detections || []) {
      const polyPts = parsePolygonPoints(d.polygon);
      if (polyPts) {
        for (const [x, y] of polyPts) {
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
      const box = parseBoundingBox(d.bounding_box);
      if (box) {
        if (box.x2 > maxX) maxX = box.x2;
        if (box.y2 > maxY) maxY = box.y2;
      }
    }
    // Use EXIF-transposed image_width x image_height when coordinates are in pixel space (> 1000),
    // otherwise keep 0-1000 normalized coordinate space.
    const isPixelSpace = maxX > 1000 || maxY > 1000;
    if (isPixelSpace) {
      return {
        viewW: Math.max(currentPhoto?.imageWidth || imgNaturalDims?.w || 0, maxX, 1),
        viewH: Math.max(currentPhoto?.imageHeight || imgNaturalDims?.h || 0, maxY, 1),
      };
    }
    return {
      viewW: 1000,
      viewH: 1000,
    };
  })();

  const getDetectionClassTag = (det) => {
    const rawClass = det?.type || det?.category || det?.class || det?.class_name;
    return rawClass ? String(rawClass).toUpperCase() : "DETECTED";
  };

  const { classColorMap, classLegend } = (() => {
    const map = new Map();
    const legend = [];
    for (const det of currentPhoto?.detections || []) {
      const key = String(det?.label || getDetectionClassTag(det));
      if (!map.has(key)) {
        const color = ROBOFLOW_PALETTE[map.size % ROBOFLOW_PALETTE.length];
        map.set(key, color);
        legend.push({
          key,
          label: det?.label || key,
          classTag: getDetectionClassTag(det),
          severity: det?.severity || null,
          confidence: det?.confidence ?? null,
          color,
          count: 1,
        });
      } else {
        const existing = legend.find((item) => item.key === key);
        if (existing) {
          existing.count += 1;
          if (det?.confidence != null && (existing.confidence == null || det.confidence > existing.confidence)) {
            existing.confidence = det.confidence;
          }
        }
      }
    }
    return { classColorMap: map, classLegend: legend };
  })();

  const goToNext = () => {
    if (currentIndex < allPhotos.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetZoom();
    }
  };

  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      resetZoom();
    }
  };

  const onTouchStart = (e) => {
    if (zoomLevel === 1) {
      setTouchEnd(null);
      setTouchStart(e.targetTouches[0].clientX);
    }
  };

  const onTouchMove = (e) => {
    if (zoomLevel === 1) {
      setTouchEnd(e.targetTouches[0].clientX);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd || zoomLevel > 1) return;

    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      goToNext();
    } else if (isRightSwipe) {
      goToPrevious();
    }
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(prev + 0.5, 3));
  };

  const handleZoomOut = () => {
    if (zoomLevel > 1) {
      setZoomLevel((prev) => Math.max(prev - 0.5, 1));
    } else {
      resetZoom();
    }
  };

  const resetZoom = () => {
    setZoomLevel(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (zoomLevel > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y,
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && zoomLevel > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (e) => {
    switch (e.key) {
      case "ArrowLeft":
        goToPrevious();
        break;
      case "ArrowRight":
        goToNext();
        break;
      case "+":
      case "=":
        handleZoomIn();
        break;
      case "-":
      case "_":
        handleZoomOut();
        break;
      case "Escape":
        onClose();
        break;
      default:
        break;
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      handleZoomIn();
    } else {
      handleZoomOut();
    }
  };

  const handleDownloadImage = async () => {
    if (!currentPhoto?.url) return;
    const baseName = `${currentPhoto.label.toLowerCase()}-photo-${currentIndex + 1}`;
    if (!hasDetections || !showAnnotations) {
      await downloadSingleImage(currentPhoto.url, `${baseName}.jpg`);
      return;
    }

    try {
      const response = await fetch(currentPhoto.url, { mode: "cors" });
      if (!response.ok) throw new Error("Failed to fetch image");
      const blob = await response.blob();
      let drawable = null;
      let drawW = viewW;
      let drawH = viewH;

      if (typeof createImageBitmap === "function") {
        const bitmap = await createImageBitmap(blob, {
          imageOrientation: "from-image",
        });
        drawable = bitmap;
        drawW = bitmap.width || viewW;
        drawH = bitmap.height || viewH;
      } else {
        const objectUrl = URL.createObjectURL(blob);
        const img = await new Promise((resolve, reject) => {
          const image = new Image();
          image.style.imageOrientation = "from-image";
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = objectUrl;
        });
        drawable = img;
        drawW = img.naturalWidth || currentPhoto?.imageWidth || viewW;
        drawH = img.naturalHeight || currentPhoto?.imageHeight || viewH;
        URL.revokeObjectURL(objectUrl);
      }

      const canvas = document.createElement("canvas");
      canvas.width = drawW;
      canvas.height = drawH;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(drawable, 0, 0, canvas.width, canvas.height);
      if (drawable && typeof drawable.close === "function") {
        drawable.close();
      }

      const scaleX = canvas.width / viewW;
      const scaleY = canvas.height / viewH;

      for (const det of currentPhoto.detections) {
        const key = String(det?.label || getDetectionClassTag(det));
        const col = classColorMap.get(key) || ROBOFLOW_PALETTE[0];
        const pts = parsePolygonPoints(det.polygon);
        const bbox = parseBoundingBox(det.bounding_box);

        ctx.save();
        ctx.fillStyle = col.fill;
        ctx.strokeStyle = col.stroke;
        ctx.lineWidth = Math.max(2, Math.round(canvas.width * 0.0035));

        if (pts && pts.length >= 3) {
          ctx.beginPath();
          pts.forEach(([x, y], idx) => {
            if (idx === 0) ctx.moveTo(x * scaleX, y * scaleY);
            else ctx.lineTo(x * scaleX, y * scaleY);
          });
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (bbox) {
          ctx.fillRect(
            bbox.x1 * scaleX,
            bbox.y1 * scaleY,
            bbox.w * scaleX,
            bbox.h * scaleY,
          );
          ctx.strokeRect(
            bbox.x1 * scaleX,
            bbox.y1 * scaleY,
            bbox.w * scaleX,
            bbox.h * scaleY,
          );
        }
        ctx.restore();
      }

      const outBlob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!outBlob) throw new Error("Canvas export failed");

      const dlUrl = URL.createObjectURL(outBlob);
      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = `${baseName}-annotated.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(dlUrl);
    } catch (err) {
      console.warn("Annotated download fallback:", err);
      toast.error("Could not render annotations for download; downloading original.");
      await downloadSingleImage(currentPhoto.url, `${baseName}.jpg`);
    }
  };

  return (
    <div
      ref={modalRef} // 3. Attach the ref here
      className="fixed inset-0 bg-black bg-opacity-95 flex items-center justify-center z-50 focus:outline-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
      tabIndex={-1} // 4. Change to -1 so it can be programmatically focused
    >
      <div className="absolute top-4 right-4 flex items-center gap-2 z-20">
        {hasDetections && (
          <button
            type="button"
            onClick={() => setShowAnnotations((prev) => !prev)}
            className={`cursor-pointer flex items-center gap-1.5 text-white rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium shadow-lg transition-all hover:scale-105 ${
              showAnnotations
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-slate-700 hover:bg-slate-600"
            }`}
            title={showAnnotations ? "Switch to Normal Image" : "Switch to Annotated Image"}
          >
            {showAnnotations ? <Eye size={18} /> : <Scan size={18} />}
            <span>
              {showAnnotations
                ? `Normal Image`
                : `Annotated (${currentPhoto.detections.length})`}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={handleDownloadImage}
          className="cursor-pointer flex items-center gap-1.5 text-white hover:text-gray-200 bg-blue-600 hover:bg-blue-700 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium shadow-lg transition-all hover:scale-105"
          title={
            hasDetections && showAnnotations
              ? "Download annotated image"
              : "Download normal image"
          }
        >
          <Download size={18} />
          <span className="hidden sm:inline">
            {hasDetections && showAnnotations ? "Download Annotated" : "Download"}
          </span>
        </button>

        <button
          onClick={onClose}
          className="cursor-pointer text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-2 shadow-lg transition-all hover:scale-110"
          title="Close (Esc)"
        >
          <X size={24} />
        </button>
      </div>

      <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 max-w-[70vw]">
        <div className="text-white bg-black/60 backdrop-blur-xs px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold">
          {currentIndex + 1} / {allPhotos.length}
        </div>
        {(washroomName || (score !== null && score !== undefined)) && (
          <div className="flex items-center gap-2 text-white bg-black/60 backdrop-blur-xs px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border border-white/10">
            {washroomName && (
              <span className="inline-flex items-center gap-1.5 max-w-[200px] sm:max-w-xs truncate">
                <MapPin size={14} className="text-cyan-400 shrink-0" />
                <span className="truncate">{washroomName}</span>
              </span>
            )}
            {washroomName && score !== null && score !== undefined && (
              <span className="text-white/30">|</span>
            )}
            {score !== null && score !== undefined && (
              <span className="font-bold text-amber-300 shrink-0">
                Score: {typeof score === "number" ? score.toFixed(2) : score}
              </span>
            )}
          </div>
        )}
      </div>

      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden pb-24"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        style={{
          cursor:
            zoomLevel > 1 ? (isDragging ? "grabbing" : "grab") : "default",
        }}
      >
        <div
          className="relative inline-flex items-center justify-center max-w-full max-h-full select-none transition-transform duration-200"
          style={{
            transform: `scale(${zoomLevel}) translate(${position.x / zoomLevel}px, ${position.y / zoomLevel}px)`,
            transformOrigin: "center center",
          }}
        >
          <img
            src={currentPhoto.url}
            alt={`${currentPhoto.label} ${currentIndex + 1}`}
            className="max-w-[92vw] max-h-[75vh] object-contain block select-none"
            style={{ imageOrientation: "from-image" }}
            onLoad={(e) => {
              setImgNaturalDims({
                w: e.currentTarget.naturalWidth,
                h: e.currentTarget.naturalHeight,
              });
            }}
            onError={(e) => {
              e.target.src =
                'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="white"%3EImage not found%3C/text%3E%3C/svg%3E';
            }}
            draggable={false}
          />
          {hasDetections && showAnnotations && (
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox={`0 0 ${viewW} ${viewH}`}
              preserveAspectRatio="none"
            >
              {currentPhoto.detections.map((det, dIdx) => {
                const key = String(det?.label || getDetectionClassTag(det));
                const col = classColorMap.get(key) || ROBOFLOW_PALETTE[0];
                const polyPts = parsePolygonPoints(det.polygon);
                const polyPoints = polyPts
                  ? polyPts.map(([x, y]) => `${x},${y}`).join(" ")
                  : null;
                const bbox = parseBoundingBox(det.bounding_box);
                const isHovered = hoveredClassKey === key;
                const isDimmed =
                  hoveredClassKey !== null && hoveredClassKey !== key;

                return (
                  <g key={dIdx} opacity={isDimmed ? 0.18 : 1}>
                    {polyPoints ? (
                      <polygon
                        points={polyPoints}
                        fill={col.fill}
                        stroke={col.stroke}
                        strokeWidth={isHovered ? 3.5 : 2}
                        vectorEffect="non-scaling-stroke"
                      />
                    ) : (
                      bbox && (
                        <rect
                          x={bbox.x1}
                          y={bbox.y1}
                          width={bbox.w}
                          height={bbox.h}
                          fill={col.fill}
                          stroke={col.stroke}
                          strokeWidth={isHovered ? 3.5 : 2}
                          vectorEffect="non-scaling-stroke"
                        />
                      )
                    )}
                  </g>
                );
              })}
            </svg>
          )}
        </div>

        <div
          className={`absolute top-4 left-1/2 transform -translate-x-1/2 px-4 py-2 rounded-full text-white font-semibold text-lg shadow-lg ${
            currentPhoto.color === "blue" ? "bg-blue-500" : "bg-green-500"
          }`}
        >
          {currentPhoto.label}
        </div>
      </div>

      {hasDetections && showAnnotations && (
        <aside className="hidden md:flex flex-col absolute right-4 top-20 bottom-24 w-72 lg:w-80 bg-slate-950/90 backdrop-blur-md border border-white/15 rounded-2xl overflow-hidden z-20 shadow-2xl">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Detected Classes
              </p>
              <p className="text-[11px] text-slate-400">
                Hover a class to highlight on image
              </p>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/10 text-white">
              {currentPhoto.detections.length}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-700">
            {classLegend.map((item) => {
              const isActive = hoveredClassKey === item.key;
              return (
                <div
                  key={item.key}
                  onMouseEnter={() => setHoveredClassKey(item.key)}
                  onMouseLeave={() => setHoveredClassKey(null)}
                  className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition-all cursor-default ${
                    isActive
                      ? "bg-white/15 border-white/40"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-sm shrink-0 mt-0.5 border border-white/30"
                    style={{ backgroundColor: item.color.stroke }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <p className="text-xs font-semibold text-white truncate">
                        {item.label}
                      </p>
                      {item.count > 1 && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-200 shrink-0">
                          ×{item.count}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-white/10">
                        {item.classTag}
                      </span>
                      {item.severity && (
                        <span className="text-[10px] uppercase font-medium text-slate-300">
                          {item.severity}
                        </span>
                      )}
                      {item.confidence != null && (
                        <span className="text-[10px] text-slate-400 ml-auto">
                          {Math.round(Number(item.confidence) * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>
      )}

      {currentIndex > 0 && (
        <button
          onClick={goToPrevious}
          className="absolute cursor-pointer left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-3 shadow-lg transition-all hover:scale-110 z-20 hidden md:block"
          title="Previous (←)"
        >
          <ChevronLeft size={32} />
        </button>
      )}

      {currentIndex < allPhotos.length - 1 && (
        <button
          onClick={goToNext}
          className={`absolute cursor-pointer top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 bg-black bg-opacity-50 rounded-full p-3 shadow-lg transition-all hover:scale-110 z-20 hidden md:block ${
            hasDetections && showAnnotations ? "right-[21.5rem]" : "right-4"
          }`}
          title="Next (→)"
        >
          <ChevronRight size={32} />
        </button>
      )}

      <div className="absolute left-4 top-20 flex flex-col items-center gap-3 bg-black bg-opacity-50 rounded-full px-3 py-4 z-20">
        <button
          onClick={handleZoomIn}
          disabled={zoomLevel >= 3}
          className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
          title="Zoom In (+)"
        >
          <ZoomIn size={22} />
        </button>

        <span className="text-white font-medium text-sm py-1">
          {Math.round(zoomLevel * 100)}%
        </span>

        <button
          onClick={handleZoomOut}
          disabled={zoomLevel <= 1}
          className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
          title="Zoom Out (-)"
        >
          <ZoomOut size={22} />
        </button>

        <div className="w-6 h-px bg-gray-600 my-1"></div>

        <button
          onClick={resetZoom}
          disabled={zoomLevel === 1}
          className="text-white cursor-pointer hover:text-gray-300 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-110"
          title="Reset Zoom"
        >
          <Maximize2 size={20} />
        </button>
      </div>

      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-white text-xs bg-black bg-opacity-50 px-3 py-1 rounded-full md:hidden">
        Swipe left/right to navigate
      </div>

      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-black bg-opacity-60 rounded-lg p-2 max-w-[95vw] overflow-x-auto z-20 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {allPhotos.map((photo, idx) => (
          <button
            key={idx}
            onClick={() => {
              setCurrentIndex(idx);
              resetZoom();
            }}
            className={`relative cursor-pointer flex-shrink-0 w-14 h-14 rounded overflow-hidden border-2 transition-all ${
              idx === currentIndex
                ? photo.color === "blue"
                  ? "border-blue-500 ring-2 ring-blue-400"
                  : "border-green-500 ring-2 ring-green-400"
                : "border-gray-600 hover:border-gray-400"
            }`}
          >
            <img
              src={photo.url}
              alt={`Thumbnail ${idx + 1}`}
              className="w-full h-full object-cover"
              onError={(e) => (e.target.style.display = "none")}
            />
            <span
              className={`absolute top-0.5 left-0.5 ${
                photo.color === "blue" ? "bg-blue-500" : "bg-green-500"
              } text-white px-1.5 py-0.5 text-[10px] font-bold rounded`}
            >
              {photo.label[0]}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

/* ================= EDIT SCORE MODAL ================= */
const EditScoreModal = ({ review, companyFilter = null, onClose }) => {
  const [score, setScore] = useState(() => Number(review?.score ?? 0));
  const [triggerEscalation, setTriggerEscalation] = useState(false);
  const { mutateAsync: updateScoreAsync, isPending: isUpdating } = useUpdateReviewScore();

  const companyId = review?.company_id
    ? String(review.company_id)
    : review?.location?.company_id
    ? String(review.location.company_id)
    : companyFilter
    ? String(companyFilter)
    : null;

  const locationId = review?.location_id
    ? String(review.location_id)
    : review?.location?.id
    ? String(review.location.id)
    : null;

  // 1. Fetch Company SLA
  const { data: companySlaData, isLoading: loadingCompanySla } = useCompanySlaConfig(
    companyId,
    Boolean(companyId)
  );

  // 2. Fetch Washroom SLA override
  const { data: washroomSlaData, isLoading: loadingWashroomSla } = useWashroomSlaConfig(
    locationId,
    Boolean(locationId)
  );

  const isCompanySlaActive = Boolean(companySlaData?.enabled);
  const companyThreshold = companySlaData?.configuration?.threshold_score != null
    ? Number(companySlaData.configuration.threshold_score)
    : null;

  const washroomSlaConfig = washroomSlaData?.configuration || washroomSlaData;
  const isWashroomSlaActive = Boolean(washroomSlaData?.enabled || washroomSlaConfig?.enabled || washroomSlaConfig?.is_active);
  const washroomThreshold = washroomSlaConfig?.threshold_score != null
    ? Number(washroomSlaConfig.threshold_score)
    : null;

  // Effective threshold: Washroom override takes precedence if active, otherwise company fallback
  let effectiveThreshold = null;
  let thresholdSource = "None";
  let isSlaActive = false;

  if (!isCompanySlaActive) {
    thresholdSource = "Company SLA Inactive";
    isSlaActive = false;
  } else if (isWashroomSlaActive && washroomThreshold != null) {
    effectiveThreshold = washroomThreshold;
    thresholdSource = "Washroom Custom Threshold";
    isSlaActive = true;
  } else if (companyThreshold != null) {
    effectiveThreshold = companyThreshold;
    thresholdSource = "Company Baseline Policy";
    isSlaActive = true;
  } else {
    effectiveThreshold = 7.5;
    thresholdSource = "System Default";
    isSlaActive = true;
  }

  const numericScore = parseFloat(score);
  const isValidScore = !isNaN(numericScore) && numericScore >= 0 && numericScore <= 10;
  const willBreach = isValidScore && isSlaActive && effectiveThreshold != null && numericScore < effectiveThreshold;

  const handleSave = (e) => {
    e.preventDefault();
    if (!isValidScore) {
      toast.error("Score must be a number between 0 and 10");
      return;
    }

    const promise = updateScoreAsync({
      reviewId: review.id,
      newScore: numericScore,
      trigger_escalation: triggerEscalation,
    });

    onClose();

    toast.promise(promise, {
      loading: "Updating score...",
      success: "Score updated successfully!",
      error: (err) => err?.message || "Failed to update score",
    });
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isUpdating) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
              <Edit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Modify AI Hygiene Score
              </h3>
              <p className="text-xs text-slate-500">
                Review #{review?.id ? String(review.id) : ""} &bull; {review?.location?.name || "Washroom"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isUpdating}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          {/* Current vs New Score Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Original / Saved Score:</span>
              <span className="font-bold font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {(review?.original_score ?? review?.score ?? 0).toFixed(1)} / 10
              </span>
            </div>

            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              New Hygiene Score (0.0 – 10.0)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                disabled={isUpdating}
                className="w-24 px-3 py-2 text-sm font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={score || 0}
                onChange={(e) => setScore(e.target.value)}
                disabled={isUpdating}
                className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <span className={`text-sm font-bold min-w-10 text-right ${getScoreColor(numericScore)}`}>
                {isValidScore ? numericScore.toFixed(1) : "--"}
              </span>
            </div>
          </div>

          {/* SLA Thresholds Standards Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-indigo-500" />
                SLA Policy & Thresholds
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isSlaActive
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                    : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {loadingCompanySla ? "Checking..." : isSlaActive ? "SLA Active" : "SLA Inactive"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {/* Company Threshold */}
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">Company Level Threshold:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {loadingCompanySla
                    ? "Loading..."
                    : !isCompanySlaActive
                    ? "Disabled"
                    : companyThreshold != null
                    ? `${companyThreshold.toFixed(1)} / 10`
                    : "Default (7.5 / 10)"}
                </span>
              </div>

              {/* Washroom Threshold */}
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 block mb-0.5">Washroom Override:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {loadingWashroomSla
                    ? "Loading..."
                    : isWashroomSlaActive && washroomThreshold != null
                    ? `${washroomThreshold.toFixed(1)} / 10 (Custom)`
                    : "Inherits Company Policy"}
                </span>
              </div>
            </div>

            {/* Effective Target Banner */}
            {isSlaActive && effectiveThreshold != null && (
              <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300">
                <span>Effective Applicable Threshold:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {effectiveThreshold.toFixed(1)} / 10 ({thresholdSource})
                </span>
              </div>
            )}

            {/* Live Impact Assessment Preview */}
            {effectiveThreshold != null && isValidScore && (
              <div
                className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
                  !isSlaActive
                    ? "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    : willBreach
                    ? "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-900"
                    : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900"
                }`}
              >
                {!isSlaActive ? (
                  <>
                    <Clock className="w-4 h-4 shrink-0 text-slate-500" />
                    <span>SLA is inactive for this company/location. Score is saved for quality reporting only.</span>
                  </>
                ) : willBreach ? (
                  <>
                    <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>
                      Score <strong className="font-bold">{numericScore.toFixed(1)}</strong> is below threshold ({effectiveThreshold.toFixed(1)}). {triggerEscalation ? "SLA breach escalation will be triggered." : "Escalation toggle is OFF (Silent Mode)."}
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      Score <strong className="font-bold">{numericScore.toFixed(1)}</strong> meets or exceeds threshold standard ({effectiveThreshold.toFixed(1)}).
                    </span>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Superadmin Escalation Override Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200/80 dark:border-purple-900/60">
            <div className="pr-3">
              <span className="text-xs font-bold text-slate-900 dark:text-white block">
                Trigger SLA Escalation on Breach
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {triggerEscalation
                  ? "ON: If modified score is below threshold, an SLA breach will alert on-ground staff."
                  : "OFF (Default): Saves score silently for AI quality reporting without alerting staff."}
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={triggerEscalation}
                onChange={(e) => setTriggerEscalation(e.target.checked)}
                disabled={isUpdating}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
            </label>
          </div>

          {/* Action Footer */}
          <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isUpdating}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating || !isValidScore}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} />
              {isUpdating ? "Updating Score..." : "Save & Update Score"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ================= EDITABLE SCORE CELL ================= */
const EditableScoreCell = ({
  review,
  autoEdit = false,
  isOngoing = false,
  canEdit = true,
  companyFilter = null,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (autoEdit && review.status === "completed" && canEdit) {
      setIsModalOpen(true);
    }
  }, [autoEdit, review.status, canEdit]);

  const handleEditClick = () => {
    if (!canEdit) {
      toast.error("You don't have permission to edit scores");
      return;
    }
    if (isOngoing) {
      toast.error(
        `Cannot edit ongoing review for ${
          review.cleaner_user?.name || "cleaner"
        }. Please wait until it's completed.`
      );
      return;
    }
    setIsModalOpen(true);
  };

  const displayScore = review.original_score ?? review.score;

  return (
    <>
      <div className="flex items-center justify-center gap-2">
        <span className={`font-semibold ${getScoreColor(displayScore)}`}>
          {typeof displayScore === "number" ? displayScore.toFixed(2) : "N/A"}
        </span>
        <button
          onClick={handleEditClick}
          className={`cursor-pointer p-1 rounded transition-colors ${
            !canEdit || isOngoing
              ? "text-slate-300 cursor-not-allowed"
              : "text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
          }`}
          title={
            !canEdit
              ? "No permission to edit"
              : isOngoing
              ? "Review in progress"
              : "Edit Score"
          }
          disabled={!canEdit || isOngoing}
        >
          <Edit2 size={14} />
        </button>
      </div>

      {isModalOpen && (
        <EditScoreModal
          review={review}
          companyFilter={companyFilter}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
};

const EmptyState = ({ message = "No reviews found" }) => (
  <div
    className="flex flex-col items-center justify-center py-16 text-center"
    style={{ color: "var(--muted-foreground)" }}
  >
    <Shield size={40} className="mb-3 opacity-60" />
    <p className="text-sm font-medium">{message}</p>
    <p className="text-xs mt-1 opacity-80">
      Try adjusting filters or selecting a different company/date
    </p>
  </div>
);

const ExplainabilityModal = ({ review, details, onClose }) => {
  const resolvedDetails = details || review?.hygiene_score?.details || {};
  const aiError =
    resolvedDetails?.ai_response?.error || resolvedDetails?.error || null;
  const explainability = resolvedDetails?.ai_response?.explainability || {};
  const rawDeductions = Array.isArray(resolvedDetails?.ai_response?.deductions)
    ? resolvedDetails.ai_response.deductions
    : null;

  // Filter out "consumables" (case-insensitive)
  const filteredKeys = Object.keys(explainability).filter(
    (key) => key.toLowerCase() !== "consumables",
  );

  const items = rawDeductions
    ? rawDeductions.map((d, idx) => ({
        key: d.title || d.label || `item_${idx}`,
        title: (d.title || d.label || "Deduction").replace(/_/g, " "),
        category: d.category || "AI Analysis",
        pts: d.points ?? d.pts ?? d.deduction ?? null,
        description: d.description || d.reason || d.message || "",
      }))
    : filteredKeys.map((key) => {
        const text = String(explainability[key] || "");
        const ptsMatch = text.match(/(-?\d+(?:\.\d+)?)\s*pts?/i);
        return {
          key,
          title: key.replace(/_/g, " "),
          category:
            key.toLowerCase().includes("vlm") || key.toLowerCase().includes("overall")
              ? "Score Summary"
              : "Surface & Ground",
          pts: ptsMatch ? Number(ptsMatch[1]) : null,
          description: text,
        };
      });

  const displayScore =
    typeof review?.score === "number"
      ? review.score.toFixed(2)
      : review?.score ?? "—";
  const hasIssues = items.some((it) => typeof it.pts === "number" && it.pts < 0);

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-white dark:bg-[#0F172A] rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden flex flex-col max-h-[85vh] border border-slate-200 dark:border-slate-800"
        style={{ color: "var(--foreground)" }}
      >
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base sm:text-lg font-extrabold flex items-center gap-2 text-[#0F172A] dark:text-white">
            <Shield className="w-5 h-5 text-[#5B4BD6] dark:text-[#A29BFE]" />
            Reason for Score
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Review Metadata Summary Strip */}
        {review && (
          <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#090F24] border-b border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600 dark:text-slate-300 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {review.location?.name || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {review.cleaner_user?.name || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {review.created_at
                  ? new Date(review.created_at).toLocaleString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })
                  : "—"}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 dark:text-slate-400 font-semibold">
                  Score:
                </span>
                <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                  {displayScore}
                </span>
                {review.id && (
                  <span className="px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[11px] font-semibold">
                    ID #{review.id}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    review.status === "completed"
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-800"
                      : "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-800"
                  }`}
                >
                  <CheckCircle className="w-3 h-3" />
                  {review.status || "completed"}
                </span>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    hasIssues
                      ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                  }`}
                >
                  <AlertCircle className="w-3 h-3" />
                  {hasIssues ? "Issues Detected" : "Score Breakdown"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
            <span>Score Deductions &amp; Breakdown</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px]">
              {items.length}
            </span>
          </div>

          {aiError && (
            <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-400 uppercase tracking-wide">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>AI Evaluation Error</span>
              </div>
              <p className="text-sm font-medium text-red-700 dark:text-red-300">
                {String(aiError)}
              </p>
              {resolvedDetails?.method && (
                <p className="text-[11px] text-red-600/80 dark:text-red-400/80">
                  Model: {resolvedDetails.method}
                </p>
              )}
            </div>
          )}

          {items.length === 0 && !aiError ? (
            <p className="text-slate-500 text-sm text-center py-6">
              No detailed explanation available.
            </p>
          ) : items.length === 0 ? null : (
            items.map((item) => (
              <div
                key={item.key}
                className="bg-white dark:bg-[#162033] p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-sm capitalize text-[#0F172A] dark:text-white">
                    {item.title}
                  </h4>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10.5px] font-semibold">
                      {item.category}
                    </span>
                    {typeof item.pts === "number" && (
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold border ${
                          item.pts < 0
                            ? "bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/50 dark:text-rose-400 dark:border-rose-800"
                            : "bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-400 dark:border-indigo-800"
                        }`}
                      >
                        {item.pts} pts
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.description}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ================= SEARCHABLE COMPANY SELECT ================= */
const SearchableCompanySelect = ({
  companies = [],
  value,
  onChange,
  disabled = false,
  placeholder = "Select company",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Auto focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm("");
    }
  }, [isOpen]);

  const selectedCompany = useMemo(() => {
    return companies.find((c) => String(c.id) === String(value));
  }, [companies, value]);

  const filteredCompanies = useMemo(() => {
    if (!searchTerm.trim()) return companies;
    const q = searchTerm.toLowerCase();
    return companies.filter((c) => c.name?.toLowerCase().includes(q));
  }, [companies, searchTerm]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-10 w-full items-center justify-between rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        style={{
          background: "var(--report-input-bg)",
          color: "var(--report-input-text)",
          borderColor: "var(--report-input-border)",
        }}
      >
        <span
          className={`truncate text-left flex-1 ${
            !selectedCompany ? "text-[var(--muted-foreground)]" : "font-medium"
          }`}
        >
          {selectedCompany ? selectedCompany.name : placeholder}
        </span>
        <div className="flex items-center gap-1.5 ml-2 shrink-0">
          {selectedCompany && !disabled && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              className="p-0.5 rounded-full hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors cursor-pointer"
              title="Clear company selection"
            >
              <X size={14} />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 opacity-60 transition-transform duration-200 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute z-50 mt-1 w-full rounded-lg border shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-100"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            minWidth: "100%",
          }}
        >
          {/* Search Bar inside Dropdown */}
          <div
            className="p-2.5 border-b"
            style={{
              borderColor: "var(--border)",
              background: "var(--muted)",
            }}
          >
            <div className="relative">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--muted-foreground)" }}
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search company name..."
                className="w-full pl-8 pr-7 py-2 text-xs rounded-md border outline-none transition-all focus:ring-1 focus:ring-[var(--primary)]"
                style={{
                  background: "var(--report-input-bg)",
                  color: "var(--report-input-text)",
                  borderColor: "var(--report-input-border)",
                }}
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsOpen(false);
                  } else if (e.key === "Enter" && filteredCompanies.length > 0) {
                    e.preventDefault();
                    onChange(String(filteredCompanies[0].id));
                    setIsOpen(false);
                    setSearchTerm("");
                  }
                }}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSearchTerm("");
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-[var(--muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer"
                  title="Clear search"
                >
                  <X size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Companies Count Header */}
          <div
            className="px-3 py-1.5 text-[11px] font-medium flex justify-between items-center border-b"
            style={{
              borderColor: "var(--border)",
              color: "var(--muted-foreground)",
            }}
          >
            <span>Companies</span>
            <span>{filteredCompanies.length} available</span>
          </div>

          {/* Company List */}
          <div className="max-h-60 overflow-y-auto p-1 custom-scroll">
            {value && !searchTerm && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setIsOpen(false);
                  setSearchTerm("");
                }}
                className="relative flex w-full cursor-pointer select-none items-center justify-between rounded-md px-2.5 py-1.5 mb-1 text-xs italic text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors border-b border-dashed"
                style={{ borderColor: "var(--border)" }}
              >
                <span>Clear Selection (All Companies)</span>
                <X size={12} />
              </button>
            )}

            {filteredCompanies.length === 0 ? (
              <div
                className="py-6 px-3 text-center text-xs space-y-1"
                style={{ color: "var(--muted-foreground)" }}
              >
                <Building2 size={20} className="mx-auto mb-1 opacity-40" />
                <p>No companies found matching &ldquo;{searchTerm}&rdquo;</p>
              </div>
            ) : (
              filteredCompanies.map((company) => {
                const isSelected = String(company.id) === String(value);
                return (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() => {
                      onChange(String(company.id));
                      setIsOpen(false);
                      setSearchTerm("");
                    }}
                    className="relative flex w-full cursor-pointer select-none items-center justify-between rounded-md px-2.5 py-2 text-sm text-left transition-colors"
                    style={{
                      background: isSelected ? "var(--primary)" : "transparent",
                      color: isSelected
                        ? "var(--primary-foreground)"
                        : "var(--foreground)",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected)
                        e.currentTarget.style.background = "var(--muted)";
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span className="truncate">{company.name}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= SEARCHABLE WASHROOM SELECT ================= */
const SearchableWashroomSelect = ({
  washrooms = [],
  value = "all",
  onChange,
  disabled = false,
  placeholder = "All Washrooms",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm("");
    }
  }, [isOpen]);

  const selectedWashroom = useMemo(() => {
    if (!value || value === "all") return null;
    return washrooms.find((w) => String(w.id) === String(value));
  }, [washrooms, value]);

  const filteredWashrooms = useMemo(() => {
    if (!searchTerm.trim()) return washrooms;
    const q = searchTerm.toLowerCase();
    return washrooms.filter((w) => w.name?.toLowerCase().includes(q));
  }, [washrooms, searchTerm]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-10 w-full items-center justify-between rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        style={{
          background: "var(--report-input-bg)",
          color: "var(--report-input-text)",
          borderColor: "var(--report-input-border)",
        }}
      >
        <span
          className={`truncate text-left flex-1 ${
            !selectedWashroom && value !== "all" ? "opacity-60" : ""
          }`}
        >
          {disabled
            ? placeholder
            : selectedWashroom
              ? selectedWashroom.name
              : "All Washrooms"}
        </span>
        <ChevronDown
          className={`h-4 w-4 ml-2 shrink-0 transition-transform duration-200 opacity-60 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div
          className="absolute left-0 right-0 z-50 mt-1.5 rounded-lg border shadow-xl overflow-hidden"
          style={{
            background: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--foreground)",
          }}
        >
          <div
            className="p-2 border-b flex items-center gap-2"
            style={{ borderColor: "var(--border)" }}
          >
            <Search size={15} className="opacity-60 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search washroom..."
              className="w-full text-sm bg-transparent outline-none"
              style={{ color: "var(--foreground)" }}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-xs opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="max-h-60 overflow-y-auto py-1">
            {!searchTerm.trim() && (
              <button
                type="button"
                onClick={() => {
                  onChange("all");
                  setIsOpen(false);
                }}
                className="w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer font-medium"
                style={{
                  background:
                    value === "all" ? "var(--muted)" : "transparent",
                }}
              >
                <span>All Washrooms</span>
                {value === "all" && (
                  <Check size={15} className="text-[var(--primary)] shrink-0" />
                )}
              </button>
            )}

            {filteredWashrooms.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs opacity-60">
                No washrooms found
              </div>
            ) : (
              filteredWashrooms.map((loc) => {
                const isSelected = String(loc.id) === String(value);
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onChange(String(loc.id));
                      setIsOpen(false);
                    }}
                    className="w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    style={{
                      background: isSelected ? "var(--muted)" : "transparent",
                    }}
                  >
                    <span className="truncate pr-2">{loc.name}</span>
                    {isSelected && (
                      <Check
                        size={15}
                        className="text-[var(--primary)] shrink-0"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ================= MAIN COMPONENT ================= */
export default function ScoreManagement() {
  useRequirePermission({
    module: MODULES.SCORES,
    action: "view",
  });

  const [photoStartIndex, setPhotoStartIndex] = useState(0);
  const { canUpdate } = usePermissions();
  const canEditScores = canUpdate(MODULES.SCORE_MANAGEMENT);

  const router = useRouter();
  const searchParams = useSearchParams();
  const reviewRefs = useRef({});
  const hasHandledNotification = useRef(false);

  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState(null);
  const [photoMeta, setPhotoMeta] = useState({ washroomName: null, score: null });

  /* ================= State ================= */
  const queryClient = useQueryClient();
  const todayStr = new Date().toISOString().split("T")[0];
  const [companyFilter, setCompanyFilter] = useState("");
  const [washroomFilter, setWashroomFilter] = useState("all");
  const [startDateInput, setStartDateInput] = useState(todayStr);
  const [endDateInput, setEndDateInput] = useState(todayStr);
  const [appliedStartDate, setAppliedStartDate] = useState(todayStr);
  const [appliedEndDate, setAppliedEndDate] = useState(todayStr);
  const [explainModalData, setExplainModalData] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modifiedFilter, setModifiedFilter] = useState("all");
  const [scoreFilter, setScoreFilter] = useState("all");

  /* ================= API Queries ================= */

  // 1. Fetch Companies (fetch up to 500 so all companies are searchable)
  const { data: companiesResponse, isLoading: loadingCompanies } = useCompanies(
    1,
    500,
  );
  const companies = Array.isArray(companiesResponse?.data)
    ? companiesResponse.data
    : Array.isArray(companiesResponse)
      ? companiesResponse
      : [];

  // 1b. Fetch Washrooms for selected company
  const { data: locationsResponse, isLoading: loadingLocations } =
    useGetAllLocations(companyFilter, false, null, null, 1000);
  const washrooms = Array.isArray(locationsResponse?.data)
    ? locationsResponse.data
    : Array.isArray(locationsResponse)
      ? locationsResponse
      : [];

  const handleCompanyChange = (newCompanyId) => {
    setCompanyFilter(newCompanyId);
    setWashroomFilter("all");
  };

  // 2. Fetch Reviews via TanStack Query
  const {
    data: rawReviews,
    isLoading: loadingReviews,
    isFetching: fetchingReviews,
    refetch: refetchReviews,
  } = useAllCleanerReviews(
    {
      start_date: appliedStartDate || undefined,
      end_date: appliedEndDate || undefined,
      location_id: washroomFilter !== "all" ? washroomFilter : undefined,
    },
    companyFilter,
  );

  // Apply date range only when Apply button is clicked
  const handleApplyDateFilter = () => {
    if (startDateInput && endDateInput && startDateInput > endDateInput) {
      toast.error("From date cannot be after End date");
      return;
    }
    setAppliedStartDate(startDateInput);
    setAppliedEndDate(endDateInput);
    queryClient.invalidateQueries({ queryKey: ["cleaner-reviews", "all"] });
  };

  // Manual refresh reviews
  const handleRefreshReviews = async () => {
    try {
      await queryClient.invalidateQueries({ queryKey: ["cleaner-reviews", "all"] });
      await refetchReviews();
      toast.success("Reviews refreshed");
    } catch {
      toast.error("Failed to refresh reviews");
    }
  };

  /* ================= Filter Logic ================= */
  const filteredReviews = useMemo(() => {
    // 1. Normalize data structure
    let filtered = Array.isArray(rawReviews)
      ? rawReviews.map((r) => ({
          ...r,
          photos: {
            before: r.before_photo || [],
            after: r.after_photo || [],
            aiImages: r.hygiene_score?.details?.ai_response?.images || [],
            imageScores: r.hygiene_score?.details?.image_scores || [],
          },
        }))
      : [];

    if (searchTerm) {
      filtered = filtered.filter(
        (r) =>
          r.cleaner_user?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          r.location?.name?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (washroomFilter !== "all") {
      filtered = filtered.filter(
        (r) =>
          String(r.location_id || r.location?.id || "") ===
          String(washroomFilter),
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((r) => r.status === statusFilter);
    }

    if (modifiedFilter === "modified") {
      filtered = filtered.filter((r) => r.is_modified);
    } else if (modifiedFilter === "unmodified") {
      filtered = filtered.filter((r) => !r.is_modified);
    }

    if (scoreFilter === "high") {
      filtered = filtered.filter(
        (r) => typeof r.score === "number" && r.score >= 8,
      );
    } else if (scoreFilter === "medium") {
      filtered = filtered.filter(
        (r) => typeof r.score === "number" && r.score >= 5 && r.score <= 7,
      );
    } else if (scoreFilter === "low") {
      filtered = filtered.filter(
        (r) => typeof r.score === "number" && r.score < 5,
      );
    }

    return filtered;
  }, [rawReviews, searchTerm, washroomFilter, statusFilter, modifiedFilter, scoreFilter]);

  /* ================= Helpers ================= */
  const getReasonState = (review) => {
    const details = review?.hygiene_score?.details;
    if (!details) return { type: "none", error: null };

    const explain = details?.ai_response?.explainability;
    const deductions = details?.ai_response?.deductions;
    const hasDeductions = Array.isArray(deductions) && deductions.length > 0;
    const hasExplain =
      explain &&
      typeof explain === "object" &&
      Object.keys(explain).some((k) => k.toLowerCase() !== "consumables");

    if (hasDeductions || hasExplain) {
      return { type: "reason", error: null };
    }

    const errorMsg = details?.ai_response?.error || details?.error || null;
    if (errorMsg) {
      return { type: "error", error: String(errorMsg) };
    }

    return { type: "none", error: null };
  };

  const openPhotoModal = (photos, index = 0, meta = {}) => {
    if (!photos) return;
    setSelectedPhotos(photos);
    setPhotoStartIndex(index);
    setPhotoMeta({
      washroomName: meta?.washroomName || null,
      score: meta?.score ?? null,
    });
    setIsPhotoModalOpen(true);
  };

  const PhotoPreviewCell = ({ photos, onOpen, onOpenAt }) => {
    if (!photos) return "—";

    const before = photos.before || [];
    const after = photos.after || [];

    const previews = [
      ...before.slice(0, 1).map((url, i) => ({ url, index: i })),
      ...after.slice(0, 1).map((url, i) => ({
        url,
        index: before.length + i,
      })),
    ];

    if (previews.length === 0) return "—";

    return (
      <div className="flex justify-center gap-2">
        {previews.map((img, i) => (
          <button
            key={i}
            onClick={() => onOpenAt(img.index)}
            className="relative w-10 h-10 rounded border overflow-hidden"
          >
            <img src={img.url} alt="Review preview" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
    );
  };

  return (
    <>
      <Toaster position="top-center" />

      <div
        className="min-h-screen p-6"
        style={{ background: "var(--background)", color: "var(--foreground)" }}
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8" style={{ color: "var(--primary)" }} />
            <h1 className="text-2xl font-bold">Score Management</h1>
          </div>

          {/* Filters Card */}
          <div
            className="rounded-xl border p-4 space-y-4"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: "var(--muted-foreground)" }}
              />
              <input
                placeholder="Search by cleaner name or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border outline-none"
                style={{
                  background: "var(--report-input-bg)",
                  color: "var(--report-input-text)",
                  borderColor: "var(--report-input-border)",
                }}
              />
            </div>

            {/* Company + Washroom + From Date + End Date + Apply */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              {/* Company */}
              <div className="md:col-span-4">
                <label
                  className="text-xs font-medium mb-1 flex items-center gap-1"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  <Building2 size={14} /> Company
                </label>

                <SearchableCompanySelect
                  companies={companies}
                  value={companyFilter}
                  onChange={handleCompanyChange}
                  disabled={loadingCompanies}
                  placeholder={
                    loadingCompanies
                      ? "Loading companies..."
                      : "Select company"
                  }
                />
              </div>

              {/* Washroom */}
              <div className="md:col-span-3">
                <label
                  className="text-xs font-medium mb-1 flex items-center gap-1"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  Washroom
                </label>

                <SearchableWashroomSelect
                  washrooms={washrooms}
                  value={washroomFilter}
                  onChange={setWashroomFilter}
                  disabled={!companyFilter || loadingLocations}
                  placeholder={
                    !companyFilter
                      ? "Select company first"
                      : loadingLocations
                        ? "Loading washrooms..."
                        : "All Washrooms"
                  }
                />
              </div>

              {/* From Date */}
              <div className="md:col-span-2">
                <label
                  className="text-xs font-medium mb-1 flex items-center gap-1"
                  style={{ color: "var(--muted-foreground)" }}
                >
                  <Calendar size={14} /> From Date
                </label>
                <div className="relative">
                  <Calendar
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer pointer-events-none"
                    style={{ color: "var(--muted-foreground)" }}
                  />
                  <input
                    type="date"
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border cursor-pointer"
                    style={{
                      background: "var(--report-input-bg)",
                      color: "var(--report-input-text)",
                      borderColor: "var(--report-input-border)",
                    }}
                  />
                </div>
              </div>

              {/* End Date */}
              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label
                    className="text-xs font-medium flex items-center gap-1"
                    style={{ color: "var(--muted-foreground)" }}
                  >
                    <Calendar size={14} /> End Date
                  </label>
                  {companyFilter && (
                    <button
                      type="button"
                      onClick={handleRefreshReviews}
                      disabled={fetchingReviews}
                      className="text-xs flex items-center gap-1 transition-colors hover:opacity-80 disabled:opacity-50 cursor-pointer"
                      style={{ color: "var(--primary)" }}
                      title="Refresh reviews"
                    >
                      <RefreshCw
                        size={12}
                        className={fetchingReviews ? "animate-spin" : ""}
                      />
                      <span>{fetchingReviews ? "Refreshing..." : "Refresh"}</span>
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Calendar
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer pointer-events-none"
                    style={{ color: "var(--muted-foreground)" }}
                  />
                  <input
                    type="date"
                    value={endDateInput}
                    onChange={(e) => setEndDateInput(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 rounded-lg border cursor-pointer"
                    style={{
                      background: "var(--report-input-bg)",
                      color: "var(--report-input-text)",
                      borderColor: "var(--report-input-border)",
                    }}
                  />
                </div>
              </div>

              {/* Apply Button */}
              <div className="md:col-span-1">
                <button
                  type="button"
                  onClick={handleApplyDateFilter}
                  disabled={fetchingReviews}
                  className="w-full px-3 py-2 rounded-lg font-medium text-sm text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  Apply
                </button>
              </div>
            </div>

            {/* Status / Scores / Range + Reset */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-center">
              {/* Status */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                </SelectContent>
              </Select>

              {/* Modified */}
              <Select value={modifiedFilter} onValueChange={setModifiedFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All Reviews" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reviews</SelectItem>
                  <SelectItem value="modified">Modified Only</SelectItem>
                  <SelectItem value="unmodified">Original Only</SelectItem>
                </SelectContent>
              </Select>

              {/* Score Range */}
              <Select value={scoreFilter} onValueChange={setScoreFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Scores Range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Scores Range</SelectItem>
                  <SelectItem value="high">High (8–10)</SelectItem>
                  <SelectItem value="medium">Medium (5–7)</SelectItem>
                  <SelectItem value="low">Low (0–4)</SelectItem>
                </SelectContent>
              </Select>

              {/* Reset */}
              <button
                className="px-4 py-2 rounded-lg transition-colors hover:opacity-90"
                style={{
                  background: "var(--muted)",
                  color: "var(--foreground)",
                }}
                onClick={() => {
                  setCompanyFilter("");
                  setWashroomFilter("all");
                  setStartDateInput("");
                  setEndDateInput("");
                  setAppliedStartDate("");
                  setAppliedEndDate("");
                  setStatusFilter("all");
                  setModifiedFilter("all");
                  setScoreFilter("all");
                  setSearchTerm("");
                }}
              >
                Reset Filters
              </button>
            </div>
          </div>

          {/* Table */}
          <div
            className="hidden md:block rounded-xl border overflow-hidden relative min-h-[200px]"
            style={{
              background: "var(--surface)",
              borderColor: "var(--border)",
            }}
          >
            {loadingReviews && filteredReviews.length === 0 && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[900px]">
                <thead
                  style={{
                    background: "var(--muted)",
                    color: "var(--muted-foreground)",
                  }}
                >
                  <tr>
                    <th className="px-4 py-3 text-left w-12">#</th>
                    <th className="px-4 py-3 text-left">ACTIVITY ID</th>
                    <th className="px-4 py-3 text-left">CLEANER</th>
                    <th className="px-4 py-3 text-left">LOCATION</th>
                    <th className="px-4 py-3 text-center">PHOTOS</th>
                    <th className="px-4 py-3 text-center">ORIGINAL SCORE</th>
                    <th className="px-4 py-3 text-center">MODIFIED SCORE</th>
                    <th className="px-4 py-3 text-center">STATUS</th>
                    <th className="px-4 py-3 text-center">MODIFIED</th>
                    <th className="px-4 py-3 text-left">DATE/TIME</th>
                  </tr>
                </thead>

                <tbody>
                  {!loadingReviews && !fetchingReviews && filteredReviews.length === 0 ? (
                    <tr>
                      <td colSpan={10}>
                        <EmptyState message="No reviews found for the selected filters" />
                      </td>
                    </tr>
                  ) : (
                    filteredReviews.map((review, index) => (
                      <tr key={review.id} className="border-t">
                        {/* SERIAL NUMBER */}
                        <td className="px-4 py-4 font-mono text-xs text-slate-500">
                          {index + 1}
                        </td>

                        {/* ACTIVITY ID */}
                        <td className="px-4 py-4 font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                          #{review.id}
                        </td>

                        {/* CLEANER */}
                        <td className="px-4 py-4 font-medium">
                          {review.cleaner_user?.name || "—"}
                        </td>

                        {/* LOCATION */}
                        <td className="px-4 py-4">
                          {review.location?.name || "—"}
                        </td>

                        {/* PHOTOS */}
                        <td className="px-4 py-4 text-center">
                          <PhotoPreviewCell
                            photos={review.photos}
                            onOpenAt={(idx) =>
                              openPhotoModal(review.photos, idx, {
                                washroomName: review.location?.name,
                                score: review.score,
                              })
                            }
                          />
                        </td>

                        {/* ORIGINAL SCORE (EditableScoreCell) */}
                        <td className="px-4 py-4 text-center">
                          <div className="flex flex-col items-center justify-center gap-1">
                            <EditableScoreCell
                              review={review}
                              canEdit={canEditScores}
                              isOngoing={review.status !== "completed"}
                              companyFilter={companyFilter}
                            />
                            {/* ✅ Reason / Error / No Reason */}
                            {(() => {
                              const reasonState = getReasonState(review);
                              if (reasonState.type === "reason") {
                                return (
                                  <button
                                    onClick={() => setExplainModalData(review)}
                                    className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 mt-1 transition-colors cursor-pointer"
                                  >
                                    <AlertCircle size={12} /> View Reason
                                  </button>
                                );
                              }
                              if (reasonState.type === "error") {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => setExplainModalData(review)}
                                    title={reasonState.error}
                                    className="text-[11px] font-semibold text-red-600 dark:text-red-400 hover:text-red-800 flex items-center gap-1 mt-1 transition-colors cursor-pointer"
                                  >
                                    <AlertCircle size={12} /> Error
                                  </button>
                                );
                              }
                              return (
                                <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 mt-1">
                                  No Reason
                                </span>
                              );
                            })()}
                          </div>
                        </td>

                        {/* MODIFIED SCORE */}
                        <td className="px-4 py-4 text-center">
                          {review.is_modified ? (
                            <span
                              className={`font-semibold ${getScoreColor(review.score)}`}
                            >
                              {typeof review.score === "number"
                                ? review.score.toFixed(2)
                                : "—"}
                            </span>
                          ) : (
                            <span className="text-gray-400 font-semibold">
                              —
                            </span>
                          )}
                        </td>

                        {/* STATUS */}
                        <td className="px-4 py-4 text-center">
                          {review.status === "completed" ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-green-700 bg-green-100">
                              <CheckCircle size={14} /> completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-yellow-700 bg-yellow-100">
                              <Clock size={14} /> ongoing
                            </span>
                          )}
                        </td>

                        {/* MODIFIED */}
                        <td className="px-4 py-3">
                          <div className="flex justify-center">
                            {!review.is_modified ? (
                              <AlertCircle
                                size={18}
                                className="text-orange-500"
                                title="Original Score"
                              />
                            ) : (
                              <CheckCircle
                                size={18}
                                className="text-green-500"
                                title="Modified"
                              />
                            )}
                          </div>
                        </td>

                        {/* DATE */}
                        <td className="px-4 py-4">
                          {new Date(review.created_at).toLocaleString("en-IN", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-4 md:hidden mt-6 relative min-h-[200px]">
          {loadingReviews && filteredReviews.length === 0 && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {!loadingReviews && !fetchingReviews && filteredReviews.length === 0 ? (
            <EmptyState message="No reviews available" />
          ) : (
            filteredReviews.map((review, index) => (
              <div
                key={review.id}
                className="rounded-xl border p-4 space-y-3"
                style={{
                  background: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono font-bold text-slate-500">
                        #{index + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 font-mono text-[11px] font-semibold">
                        ID #{review.id}
                      </span>
                    </div>
                    <p className="text-sm font-semibold">
                      {review.cleaner_user?.name || "—"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {review.location?.name || "—"}
                    </p>
                  </div>

                  <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                      background:
                        review.status === "completed"
                          ? "rgba(34,197,94,.15)"
                          : "rgba(234,179,8,.15)",
                      color:
                        review.status === "completed" ? "#16a34a" : "#ca8a04",
                    }}
                  >
                    {review.status}
                  </span>
                </div>

                {/* Original Score + View Reason */}
                <div className="flex justify-between items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Original Score
                  </span>
                  <div className="flex items-center gap-2.5">
                    <EditableScoreCell
                      review={review}
                      canEdit={canEditScores}
                      isOngoing={review.status !== "completed"}
                      companyFilter={companyFilter}
                    />
                    {(() => {
                      const reasonState = getReasonState(review);
                      if (reasonState.type === "reason") {
                        return (
                          <button
                            type="button"
                            onClick={() => setExplainModalData(review)}
                            className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800 cursor-pointer"
                          >
                            <AlertCircle size={12} /> View Reason
                          </button>
                        );
                      }
                      if (reasonState.type === "error") {
                        return (
                          <button
                            type="button"
                            onClick={() => setExplainModalData(review)}
                            title={reasonState.error}
                            className="text-[11px] font-semibold text-red-600 dark:text-red-400 flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 cursor-pointer"
                          >
                            <AlertCircle size={12} /> Error
                          </button>
                        );
                      }
                      return (
                        <span className="text-[11px] font-semibold text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800">
                          No Reason
                        </span>
                      );
                    })()}
                  </div>
                </div>

                {/* Modified Score */}
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">
                    Modified Score
                  </span>
                  {review.is_modified ? (
                    <span
                      className={`font-semibold text-sm ${getScoreColor(review.score)}`}
                    >
                      {typeof review.score === "number"
                        ? review.score.toFixed(2)
                        : "—"}
                    </span>
                  ) : (
                    <span className="text-gray-400 text-sm font-semibold">
                      —
                    </span>
                  )}
                </div>

                {/* Photos */}
                <PhotoPreviewCell
                  photos={review.photos}
                  onOpenAt={(idx) =>
                    openPhotoModal(review.photos, idx, {
                      washroomName: review.location?.name,
                      score: review.score,
                    })
                  }
                />

                {/* Meta */}
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>{review.is_modified ? "Modified" : "Original"}</span>
                  <span>{new Date(review.created_at).toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {isPhotoModalOpen && selectedPhotos && (
        <PhotoModal
          photos={selectedPhotos}
          initialIndex={photoStartIndex}
          washroomName={photoMeta.washroomName}
          score={photoMeta.score}
          onClose={() => {
            setIsPhotoModalOpen(false);
            setSelectedPhotos(null);
            setPhotoMeta({ washroomName: null, score: null });
          }}
        />
      )}

      {explainModalData && (
        <ExplainabilityModal
          review={explainModalData}
          details={explainModalData?.hygiene_score?.details || explainModalData}
          onClose={() => setExplainModalData(null)}
        />
      )}
    </>
  );
}
