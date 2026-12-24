import React from 'react';
import './Skeleton.css';

export const SkeletonBox = ({ width, height, borderRadius = '12px', className = '', ...props }) => (
    <div 
        className={`skeleton-base ${className}`} 
        style={{ width, height, borderRadius, ...props.style }} 
        {...props} 
    />
);

export const SkeletonText = ({ width = '100%', height = '14px', lines = 1, gap = '8px', className = '' }) => {
    return (
        <div className={`skeleton-text-wrapper ${className}`} style={{ gap }}>
            {[...Array(lines)].map((_, i) => (
                <div 
                    key={i} 
                    className="skeleton-base" 
                    style={{ 
                        width: i === lines - 1 && lines > 1 ? '70%' : width, 
                        height 
                    }} 
                />
            ))}
        </div>
    );
};

export const CourseCardSkeleton = () => (
    <div className="skeleton-course-card">
        {/* Thumb */}
        <div className="skeleton-thumb"></div>
        
        <div className="skeleton-card-body">
            {/* Title */}
            <SkeletonText height="20px" lines={2} gap="10px" className="skeleton-title" />
            
            {/* Rating Row */}
            <div className="skeleton-rating-row">
                <SkeletonBox width="80px" height="14px" />
                <SkeletonBox width="40px" height="14px" />
            </div>
            
            {/* Stats */}
            <div className="skeleton-stats-row">
                <SkeletonBox width="60px" height="14px" />
                <SkeletonBox width="60px" height="14px" />
            </div>
        </div>

        <div className="skeleton-card-footer">
            <div className="skeleton-instructor-strip">
                <SkeletonBox width="32px" height="32px" borderRadius="50%" />
                <div className="skeleton-instructor-info">
                    <SkeletonText width="60px" height="10px" lines={1} />
                    <SkeletonText width="90px" height="14px" lines={1} className="mt-2" />
                </div>
            </div>
            <SkeletonBox width="100px" height="36px" borderRadius="12px" />
        </div>
    </div>
);

export const BlogPostSkeleton = () => (
    <div className="skeleton-blog-post">
        {/* Author row */}
        <div className="skeleton-blog-author">
            <SkeletonBox width="40px" height="40px" borderRadius="50%" />
            <div>
                <SkeletonText width="120px" height="14px" lines={1} />
                <SkeletonText width="80px" height="10px" lines={1} className="mt-2" />
            </div>
        </div>
        
        {/* Title & Excerpt */}
        <SkeletonText width="80%" height="24px" lines={1} className="skeleton-blog-title" />
        <SkeletonText width="100%" height="16px" lines={2} gap="8px" />
        
        {/* Footer */}
        <div className="skeleton-blog-footer">
            <div className="skeleton-tags">
                <SkeletonBox width="60px" height="24px" borderRadius="20px" />
                <SkeletonBox width="80px" height="24px" borderRadius="20px" />
            </div>
            <SkeletonBox width="90px" height="20px" />
        </div>
    </div>
);
