
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://fwihoehzscamepjvqtsa.supabase.co";
const supabaseKey = "sb_publishable_6KgX2ClOm9EDLKeXw-9nQA_GPga48Yk";

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
