export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      blog_posts: {
        Row: {
          author_id: string | null
          content: string
          created_at: string
          id: string
          image_url: string | null
          published_at: string | null
          title: string
          updated_at: string
        }
        Insert: {
          author_id?: string | null
          content: string
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string | null
          content?: string
          created_at?: string
          id?: string
          image_url?: string | null
          published_at?: string | null
          title?: string
          updated_at?: string
        }
      }
      booking_status: {
        Row: {
          description: string | null
          status: string
        }
        Insert: {
          description?: string | null
          status: string
        }
        Update: {
          description?: string | null
          status?: string
        }
      }
      bookings: {
        Row: {
          created_at: string
          end_date: string
          id: string
          package_id: string | null
          start_date: string
          status: string | null
          total_price: number
          travelers: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          end_date: string
          id?: string
          package_id?: string | null
          start_date: string
          status?: string | null
          total_price: number
          travelers?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          end_date?: string
          id?: string
          package_id?: string | null
          start_date?: string
          status?: string | null
          total_price?: number
          travelers?: number
          updated_at?: string
          user_id?: string | null
        }
      }
      cab_bookings: {
        Row: {
          created_at: string
          dropoff_location: string
          id: string
          pickup_date: string
          pickup_location: string
          status: string | null
          updated_at: string
          user_id: string | null
          vehicle_type: string | null
        }
        Insert: {
          created_at?: string
          dropoff_location: string
          id?: string
          pickup_date: string
          pickup_location: string
          status?: string | null
          updated_at?: string
          user_id?: string | null
          vehicle_type?: string | null
        }
        Update: {
          created_at?: string
          dropoff_location?: string
          id?: string
          pickup_date?: string
          pickup_location?: string
          status?: string | null
          updated_at?: string
          user_id?: string | null
          vehicle_type?: string | null
        }
      }
      contact_messages: {
        Row: {
          created_at: string
          email: string
          id: string
          is_read: boolean | null
          message: string
          name: string
          subject: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_read?: boolean | null
          message: string
          name: string
          subject?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_read?: boolean | null
          message?: string
          name?: string
          subject?: string | null
        }
      }
      destinations: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          popularity_score: number | null
          updated_at: string
        }
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          popularity_score?: number | null
          updated_at?: string
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          popularity_score?: number | null
          updated_at?: string
        }
      }
      itineraries: {
        Row: {
          created_at: string
          details_json: Json | null
          end_date: string | null
          id: string
          start_date: string | null
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          details_json?: Json | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          details_json?: Json | null
          end_date?: string | null
          id?: string
          start_date?: string | null
          title?: string
          updated_at?: string
          user_id?: string | null
        }
      }
      payments: {
        Row: {
          amount: number
          booking_id: string | null
          created_at: string
          id: string
          payment_method: string | null
          status: string | null
          transaction_id: string | null
        }
        Insert: {
          amount: number
          booking_id?: string | null
          created_at?: string
          id?: string
          payment_method?: string | null
          status?: string | null
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          booking_id?: string | null
          created_at?: string
          id?: string
          payment_method?: string | null
          status?: string | null
          transaction_id?: string | null
        }
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          first_name: string | null
          id: string
          is_admin: boolean | null
          last_name: string | null
          phone: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          first_name?: string | null
          id: string
          is_admin?: boolean | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          first_name?: string | null
          id?: string
          is_admin?: boolean | null
          last_name?: string | null
          phone?: string | null
          updated_at?: string
        }
      }
      reviews: {
        Row: {
          comment: string | null
          created_at: string
          destination_id: string | null
          id: string
          package_id: string | null
          rating: number | null
          user_id: string | null
        }
        Insert: {
          comment?: string | null
          created_at?: string
          destination_id?: string | null
          id?: string
          package_id?: string | null
          rating?: number | null
          user_id?: string | null
        }
        Update: {
          comment?: string | null
          created_at?: string
          destination_id?: string | null
          id?: string
          package_id?: string | null
          rating?: number | null
          user_id?: string | null
        }
      }
      travel_packages: {
        Row: {
          created_at: string
          description: string | null
          destination_id: string | null
          duration_days: number | null
          id: string
          image_url: string | null
          includes: string[] | null
          price: number
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          destination_id?: string | null
          duration_days?: number | null
          id?: string
          image_url?: string | null
          includes?: string[] | null
          price: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          destination_id?: string | null
          duration_days?: number | null
          id?: string
          image_url?: string | null
          includes?: string[] | null
          price?: number
          title?: string
          updated_at?: string
        }
      }
      user_favorites: {
        Row: {
          created_at: string
          id: string
          item_id: string
          item_type: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          item_type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          item_type?: string | null
          user_id?: string | null
        }
      }
    }
  }
}
