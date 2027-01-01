package bd.bargunavoice.walkietalkie

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { WalkieTalkieScreen() }
    }
}

@Composable
fun WalkieTalkieScreen() {
    var selected by remember { mutableStateOf("জাতীয় নিউজ চ্যানেল") }
    var transmitting by remember { mutableStateOf(false) }
    val channels = listOf("জাতীয় নিউজ চ্যানেল", "বরগুনা জেলা", "উপজেলা রিপোর্টার")

    MaterialTheme {
        Surface(Modifier.fillMaxSize(), color = MaterialTheme.colorScheme.background) {
            Column(
                Modifier.fillMaxSize().padding(22.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Spacer(Modifier.height(24.dp))
                Text("BARGUNA VOICE", fontSize = 27.sp, color = MaterialTheme.colorScheme.primary)
                Text("WALKIE TALKIE", fontSize = 18.sp)
                Spacer(Modifier.height(28.dp))
                Text("চ্যানেল নির্বাচন", style = MaterialTheme.typography.titleMedium)
                channels.forEach { channel ->
                    FilterChip(
                        selected = selected == channel,
                        onClick = { selected = channel },
                        label = { Text(channel) },
                        modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)
                    )
                }
                Spacer(Modifier.height(30.dp))
                Button(
                    onClick = { transmitting = !transmitting },
                    modifier = Modifier.size(190.dp),
                    shape = RoundedCornerShape(100.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (transmitting) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary
                    )
                ) {
                    Text(if (transmitting) "ছাড়ুন" else "কথা বলুন", fontSize = 22.sp)
                }
                Spacer(Modifier.height(14.dp))
                Text(if (transmitting) "মাইক্রোফোন বোতাম সক্রিয় (ডেমো)" else "কথা বলতে বোতাম চাপুন (ডেমো)")
                Spacer(Modifier.weight(1f))
                Text("শুধু অ্যাডমিন অনুমোদিত সদস্যদের জন্য", style = MaterialTheme.typography.bodySmall)
                Text("প্রোটোটাইপ • লাইভ অডিও এখনো সংযুক্ত নয়", style = MaterialTheme.typography.bodySmall)
            }
        }
    }
}
