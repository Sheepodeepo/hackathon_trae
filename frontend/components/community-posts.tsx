'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useCommunityPosts } from '@/hooks/use-api'
import { MessageSquareIcon, HeartIcon, ShareIcon, PlusIcon } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { PostForm } from '@/components/post-form'

interface CommunityPostsProps {
  className?: string
  showCreateButton?: boolean
}

export function CommunityPosts({ className, showCreateButton = true }: CommunityPostsProps) {
  const { data: posts, isLoading, error } = useCommunityPosts()
  const [showCreateForm, setShowCreateForm] = useState(false)

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquareIcon className="h-5 w-5" />
            Community Posts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-muted rounded-full"></div>
                  <div className="space-y-2">
                    <div className="h-4 bg-muted rounded w-24"></div>
                    <div className="h-3 bg-muted rounded w-16"></div>
                  </div>
                </div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquareIcon className="h-5 w-5" />
            Community Posts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Failed to load community posts. Please try again.</p>
        </CardContent>
      </Card>
    )
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'health':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
      case 'nutrition':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
      case 'behavior':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300'
      case 'general':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
    }
  }

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'health':
        return 'Health'
      case 'nutrition':
        return 'Nutrition'
      case 'behavior':
        return 'Behavior'
      case 'general':
        return 'General'
      default:
        return 'Other'
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageSquareIcon className="h-5 w-5" />
            Community Posts
          </CardTitle>
          {showCreateButton && (
            <Button onClick={() => setShowCreateForm(true)} size="sm">
              <PlusIcon className="h-4 w-4 mr-2" />
              New Post
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {showCreateForm && (
          <div className="mb-6">
            <PostForm onSuccess={() => setShowCreateForm(false)} onCancel={() => setShowCreateForm(false)} />
          </div>
        )}
        
        {!posts || posts.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquareIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Posts Yet</h3>
            <p className="text-muted-foreground mb-4">
              Be the first to share something with the community!
            </p>
            {showCreateButton && (
              <Button onClick={() => setShowCreateForm(true)}>
                <PlusIcon className="h-4 w-4 mr-2" />
                Create First Post
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <div key={post.id} className="border rounded-lg p-4 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>
                        {post.author_name?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{post.author_name || 'Anonymous'}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <Badge className={getCategoryColor(post.category)}>
                    {getCategoryLabel(post.category)}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-semibold">{post.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{post.content}</p>
                </div>
                
                <div className="flex items-center gap-4 pt-2">
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <HeartIcon className="h-4 w-4 mr-1" />
                    {post.likes || 0}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <MessageSquareIcon className="h-4 w-4 mr-1" />
                    {post.comments || 0}
                  </Button>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    <ShareIcon className="h-4 w-4 mr-1" />
                    Share
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}