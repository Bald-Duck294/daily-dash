"use client";
import React, { useState } from "react";
import {
    User, Star, Clock, CheckCircle, AlertTriangle,
    MapPin, Calendar, TrendingUp, Building,
    ChevronsUpDown, ChevronUp, ChevronDown
} from "lucide-react";
import PhotoModal from "../PhotoModal";

export default function SingleWashroomTable({ data, metadata }) {
    const [selectedPhotos, setSelectedPhotos] = useState(null);
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc',
    });

    const handleSort = (key) => {
        setSortConfig((prev) => {
            if (prev.key === key) {
                return {
                    key,
                    direction: prev.direction === 'asc' ? 'desc' : 'asc',
                };
            }
            return { key, direction: 'asc' };
        });
    };

    const getSortedData = () => {
        if (!sortConfig.key || !data) return data;

        const sorted = [...data];

        sorted.sort((a, b) => {
            const dir = sortConfig.direction === 'asc' ? 1 : -1;

            switch (sortConfig.key) {
                case 'cleaner_name': {
                    const nameA = (a.cleaner_name || '').toLowerCase();
                    const nameB = (b.cleaner_name || '').toLowerCase();
                    if (nameA < nameB) return -1 * dir;
                    if (nameA > nameB) return 1 * dir;
                    return 0;
                }
                case 'start_time': {
                    const dateA = new Date(a.start_time || 0).getTime();
                    const dateB = new Date(b.start_time || 0).getTime();
                    return (dateA - dateB) * dir;
                }
                case 'end_time': {
                    const dateA = new Date(a.end_time || 0).getTime();
                    const dateB = new Date(b.end_time || 0).getTime();
                    return (dateA - dateB) * dir;
                }
                case 'status': {
                    const statusA = (a.status || '').toLowerCase();
                    const statusB = (b.status || '').toLowerCase();
                    if (statusA < statusB) return -1 * dir;
                    if (statusA > statusB) return 1 * dir;
                    return 0;
                }
                case 'rating': {
                    const ratingA = typeof a.rating === 'number' ? a.rating : parseFloat(a.rating) || 0;
                    const ratingB = typeof b.rating === 'number' ? b.rating : parseFloat(b.rating) || 0;
                    return (ratingA - ratingB) * dir;
                }
                case 'before_images': {
                    return (Number(a.before_image_count) - Number(b.before_image_count)) * dir;
                }
                case 'after_images': {
                    return (Number(a.after_image_count) - Number(b.after_image_count)) * dir;
                }
                case 'cleaning_time': {
                    const durA = String(a.status || "").toLowerCase() === "completed" ? (Number(a.duration_minutes) || 0) : -1;
                    const durB = String(b.status || "").toLowerCase() === "completed" ? (Number(b.duration_minutes) || 0) : -1;
                    return (durA - durB) * dir;
                }
                default:
                    return 0;
            }
        });

        return sorted;
    };

    const sortedData = getSortedData();

    const SortIcon = ({ columnKey }) => {
        if (sortConfig.key !== columnKey) {
            return <ChevronsUpDown className="w-3 h-3 text-slate-400 ml-1" />;
        }
        return sortConfig.direction === 'asc' ? (
            <ChevronUp className="w-3 h-3 text-slate-600 ml-1" />
        ) : (
            <ChevronDown className="w-3 h-3 text-slate-600 ml-1" />
        );
    };

    const formatDateTime = (date) => {
        if (!date) return "Ongoing";
        return new Date(date).toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatCleaningTime = (cleaning) => {
        if (String(cleaning?.status || "").toLowerCase() !== "completed") {
            return "N/A";
        }
        const mins = Number(cleaning?.duration_minutes);
        if (!mins || isNaN(mins) || mins <= 0) return "N/A";
        if (mins < 60) return `${Math.round(mins)} min`;
        const hrs = Math.floor(mins / 60);
        const rem = Math.round(mins % 60);
        if (rem === 0) return `${hrs} hr${hrs > 1 ? "s" : ""}`;
        return `${hrs} hr${hrs > 1 ? "s" : ""} ${rem} min`;
    };

    const getStatusBadge = (status) => {
        if (status === "completed") {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                    <CheckCircle className="w-3 h-3" />
                    Completed
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                <Clock className="w-3 h-3" />
                Ongoing
            </span>
        );
    };

    const locationParts = [metadata?.washroom_city, metadata?.washroom_state]
        .filter((v) => v && v !== "N/A");
    const hasAddress = metadata?.washroom_address && metadata.washroom_address !== "N/A";

    return (
        <div className="space-y-4">
            {/* ✅ Compact Header Banner */}
            <div className="bg-white rounded-xl px-4 py-3 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                    <h2 className="text-lg font-bold text-slate-900 truncate">
                        {metadata?.washroom_name || "Washroom Report"}
                    </h2>
                    {metadata?.washroom_type && metadata.washroom_type !== "N/A" && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 shrink-0">
                            <Building className="w-3 h-3 text-slate-500" />
                            {metadata.washroom_type}
                        </span>
                    )}
                </div>

                {(locationParts.length > 0 || hasAddress) && (
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                        {locationParts.length > 0 && (
                            <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {locationParts.join(", ")}
                            </span>
                        )}
                        {hasAddress && (
                            <span className="inline-flex items-center gap-1 text-slate-500">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                {metadata.washroom_address}
                            </span>
                        )}
                    </div>
                )}
            </div>

            {/* ✅ Compact Performance Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Avg Rating */}
                <div className="bg-blue-50/80 rounded-xl px-4 py-3 border border-blue-200 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">Avg Rating</p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-xl font-bold text-blue-900">
                                {metadata?.avg_rating ? metadata.avg_rating.toFixed(1) : "N/A"}
                            </span>
                            <span className="text-xs text-blue-600">/ 10</span>
                        </div>
                    </div>
                    <Star className="w-7 h-7 text-blue-400 shrink-0" />
                </div>

                {/* Status Card */}
                <div className="bg-slate-50 rounded-xl px-4 py-3 border border-slate-200 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-xs text-slate-600 font-semibold uppercase tracking-wide">Status</p>
                        <CheckCircle className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-green-700 font-medium">✓ Completed</span>
                        <span className="font-bold text-green-700">{metadata?.completed || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs mt-0.5">
                        <span className="text-yellow-700 font-medium">⏳ Ongoing</span>
                        <span className="font-bold text-yellow-700">{metadata?.ongoing || 0}</span>
                    </div>
                </div>

                {/* Avg Images */}
                <div className="bg-purple-50/80 rounded-xl px-4 py-3 border border-purple-200 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Avg Images</p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-xl font-bold text-purple-900">
                                {metadata?.avg_images_uploaded !== undefined &&
                                metadata?.avg_images_uploaded !== null
                                    ? Math.round(Number(metadata.avg_images_uploaded))
                                    : "N/A"}
                            </span>
                            <span className="text-xs text-purple-600">per clean</span>
                        </div>
                    </div>
                    <svg className="w-7 h-7 text-purple-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>

                {/* Avg Duration */}
                <div className="bg-green-50/80 rounded-xl px-4 py-3 border border-green-200 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-green-600 font-semibold uppercase tracking-wide">Avg Duration</p>
                        <div className="flex items-baseline gap-1 mt-0.5">
                            <span className="text-xl font-bold text-green-900">
                                {metadata?.avg_cleaning_duration || 0}
                            </span>
                            <span className="text-xs text-green-600">mins</span>
                        </div>
                    </div>
                    <Clock className="w-7 h-7 text-green-400 shrink-0" />
                </div>
            </div>

            {/* ✅ Cleaning Records Table */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200">
                    <h3 className="text-lg font-bold text-slate-900">
                        Cleaning Records
                    </h3>
                </div>

                {/* Desktop Table */}
                <div className="overflow-x-auto hidden lg:block">
                    <table className="w-full">
                        <thead className="bg-slate-100">
                            <tr>
                                {/* Sortable: Cleaner */}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('cleaner_name')}
                                        className="flex items-center gap-1 hover:text-slate-900"
                                    >
                                        <span>Cleaner</span>
                                        <SortIcon columnKey="cleaner_name" />
                                    </button>
                                </th>

                                {/* Sortable: Start Time */}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('start_time')}
                                        className="flex items-center gap-1 hover:text-slate-900"
                                    >
                                        <span>Start Time</span>
                                        <SortIcon columnKey="start_time" />
                                    </button>
                                </th>

                                {/* Sortable: End Time */}
                                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('end_time')}
                                        className="flex items-center gap-1 hover:text-slate-900"
                                    >
                                        <span>End Time</span>
                                        <SortIcon columnKey="end_time" />
                                    </button>
                                </th>

                                {/* Sortable: Cleaning Time */}
                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('cleaning_time')}
                                        className="flex items-center justify-center gap-1 hover:text-slate-900 w-full"
                                    >
                                        <span>Cleaning Time</span>
                                        <SortIcon columnKey="cleaning_time" />
                                    </button>
                                </th>

                                {/* Sortable: Status */}
                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('status')}
                                        className="flex items-center justify-center gap-1 hover:text-slate-900 w-full"
                                    >
                                        <span>Status</span>
                                        <SortIcon columnKey="status" />
                                    </button>
                                </th>

                                {/* Sortable: Rating */}
                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('rating')}
                                        className="flex items-center justify-center gap-1 hover:text-slate-900 w-full"
                                    >
                                        <span>Rating</span>
                                        <SortIcon columnKey="rating" />
                                    </button>
                                </th>

                                {/* Sortable: Before Images */}
                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('before_images')}
                                        className="flex items-center justify-center gap-1 hover:text-slate-900 w-full"
                                    >
                                        <span>Before</span>
                                        <SortIcon columnKey="before_images" />
                                    </button>
                                </th>

                                {/* Sortable: After Images */}
                                <th className="px-4 py-3 text-center text-xs font-semibold text-slate-600 uppercase">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('after_images')}
                                        className="flex items-center justify-center gap-1 hover:text-slate-900 w-full"
                                    >
                                        <span>After</span>
                                        <SortIcon columnKey="after_images" />
                                    </button>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {sortedData && sortedData.length > 0 ? (
                                sortedData.map((cleaning) => (
                                    <tr key={cleaning.id} className="hover:bg-slate-50">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <User className="w-4 h-4 text-blue-600" />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-800">{cleaning.cleaner_name}</p>
                                                    {cleaning.cleaner_phone && (
                                                        <p className="text-xs text-slate-500">{cleaning.cleaner_phone}</p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-700">
                                            {formatDateTime(cleaning.start_time)}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-700">
                                            {formatDateTime(cleaning.end_time)}
                                        </td>
                                        <td className="px-4 py-3 text-center text-sm font-medium text-slate-700 whitespace-nowrap">
                                            {formatCleaningTime(cleaning)}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {getStatusBadge(cleaning.status)}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-50 text-yellow-700 rounded border border-yellow-200">
                                                <Star className="w-3 h-3" />
                                                <span className="font-semibold text-sm">
                                                    {cleaning?.rating ? (typeof cleaning.rating === 'number' ? cleaning.rating.toFixed(1) : cleaning.rating) : "N/A"}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="text-sm font-medium text-slate-700">
                                                {cleaning.before_image_count || 0}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <span className="text-sm font-medium text-slate-700">
                                                {cleaning.after_image_count || 0}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="px-4 py-8 text-center text-slate-500">
                                        No cleaning records found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile View */}
                <div className="lg:hidden divide-y divide-slate-200">
                    {sortedData && sortedData.length > 0 ? (
                        sortedData.map((cleaning) => (
                            <div key={cleaning.id} className="p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                                            <User className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-slate-800">{cleaning.cleaner_name}</p>
                                        </div>
                                    </div>
                                    {getStatusBadge(cleaning.status)}
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-sm">
                                    <div>
                                        <p className="text-slate-500">Start:</p>
                                        <p className="font-medium">{formatDateTime(cleaning.start_time)}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">End:</p>
                                        <p className="font-medium">{formatDateTime(cleaning.end_time)}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Cleaning Time:</p>
                                        <p className="font-medium">{formatCleaningTime(cleaning)}</p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Rating:</p>
                                        <p className="font-medium">
                                            {cleaning?.rating ? (typeof cleaning.rating === 'number' ? cleaning.rating.toFixed(1) : cleaning.rating) : "N/A"} ⭐
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-slate-500">Images:</p>
                                        <p className="font-medium">
                                            {cleaning.before_image_count || 0} + {cleaning.after_image_count || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-8 text-center text-slate-500">
                            No cleaning records found
                        </div>
                    )}
                </div>
            </div>

            {selectedPhotos && (
                <PhotoModal
                    photos={selectedPhotos}
                    onClose={() => setSelectedPhotos(null)}
                />
            )}
        </div>
    );
}
